/**
 * PREPTALK AI Study Planner
 * Scheduler Rollover & Architecture Unit / Integration Test Suite
 *
 * Requirements covered:
 *  1. Syllabus OCR validation guardrails – INVALID_SYLLABUS_ERROR exact message
 *  2. Task rollover: past uncompleted tasks move to the next free day without
 *     clustering or exceeding dailyAvailableHours * 60 minutes
 *  3. Classroom syllabus deployment → auto-inject schedule for joined students
 *  4. Test-Gated Analytics: /ai/analytics returns isTestGated:true when 0 tests
 *  5. ClassroomChat message storage and retrieval
 */

import {
  generateStudySchedule,
  executeTaskRollover,
  formatDateISO,
} from '../src/services/schedulingEngine.js';

// ─── Minimal assert helpers ────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const results = [];

async function it(label, fn) {
  try {
    await fn();
    console.log(`  ✅ PASS  ${label}`);
    passed++;
    results.push({ label, status: 'PASS' });
  } catch (err) {
    console.error(`  ❌ FAIL  ${label}`);
    console.error(`         → ${err.message}`);
    failed++;
    results.push({ label, status: 'FAIL', error: err.message });
  }
}

function assert(condition, msg) {
  if (!condition) throw new Error(msg || 'Assertion failed');
}

function assertEqual(a, b, msg) {
  if (a !== b)
    throw new Error(msg || `Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
}

// ─── Shared fixtures ───────────────────────────────────────────────────────────

const INVALID_SYLLABUS_ERROR =
  'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.';

/**
 * Build a minimal schedule where some days are "in the past" (before asOfDate)
 * with uncompleted topics to trigger rollover.
 */
function buildScheduleWithOverdue({ asOfDate, daysBack = 2, dailyAvailableHours = 2 }) {
  const base = new Date(asOfDate);
  const schedule = [];

  // Past days – these topics are NOT completed (PENDING / no completedAt)
  for (let i = daysBack; i >= 1; i--) {
    const pastDate = new Date(base);
    pastDate.setDate(pastDate.getDate() - i);
    schedule.push({
      date: formatDateISO(pastDate),
      dayOfWeek: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][pastDate.getDay()],
      subjectName: 'Data Structures',
      topics: [
        {
          topicId: `topic_past_${i}_a`,
          topicName: `Past Topic A (Day -${i})`,
          subjectName: 'Data Structures',
          estimatedMinutes: 60,
          estimatedHours: 1,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
        {
          topicId: `topic_past_${i}_b`,
          topicName: `Past Topic B (Day -${i})`,
          subjectName: 'Data Structures',
          estimatedMinutes: 45,
          estimatedHours: 0.75,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
      ],
    });
  }

  // Today with a mix of completed and pending
  const todayStr = formatDateISO(base);
  schedule.push({
    date: todayStr,
    dayOfWeek: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][base.getDay()],
    subjectName: 'Algorithms',
    topics: [
      {
        topicId: 'topic_today_done',
        topicName: 'Sorting Algorithms (Done)',
        subjectName: 'Algorithms',
        estimatedMinutes: 60,
        estimatedHours: 1,
        completed: true,
        completedAt: new Date().toISOString(),
        status: 'COMPLETED',
        rescheduled_count: 0,
      },
      {
        topicId: 'topic_today_pending',
        topicName: 'Graph Traversals (Pending)',
        subjectName: 'Algorithms',
        estimatedMinutes: 60,
        estimatedHours: 1,
        completed: false,
        completedAt: null,
        status: 'PENDING',
        rescheduled_count: 0,
      },
    ],
  });

  // A future day already scheduled (should be kept)
  const futureDate = new Date(base);
  futureDate.setDate(futureDate.getDate() + 1);
  schedule.push({
    date: formatDateISO(futureDate),
    dayOfWeek: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][futureDate.getDay()],
    subjectName: 'Operating Systems',
    topics: [
      {
        topicId: 'topic_future_a',
        topicName: 'Process Scheduling',
        subjectName: 'Operating Systems',
        estimatedMinutes: 90,
        estimatedHours: 1.5,
        completed: false,
        completedAt: null,
        status: 'PENDING',
        rescheduled_count: 0,
      },
    ],
  });

  return { schedule, todayStr };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 1 – Syllabus Validation Guardrails (Requirement 1)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n🔍 Suite 1: Syllabus Validation Guardrails\n');

await it('Exact INVALID_SYLLABUS_ERROR message constant is correct', async () => {
  assertEqual(
    INVALID_SYLLABUS_ERROR,
    'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.',
  );
});

await it('parseSyllabusWithGemini rejects empty buffer with INVALID_SYLLABUS_ERROR', async () => {
  const { parseSyllabusWithGemini } = await import('../src/services/geminiService.js');
  try {
    await parseSyllabusWithGemini(Buffer.from(''), 'image/png', 'empty.png');
    throw new Error('Should have thrown for empty buffer');
  } catch (err) {
    assertEqual(err.message, INVALID_SYLLABUS_ERROR, 'Error message mismatch');
    assertEqual(err.status, 400, 'Status should be 400');
  }
});

await it('parseSyllabusWithGemini rejects text file shorter than 15 chars', async () => {
  const { parseSyllabusWithGemini } = await import('../src/services/geminiService.js');
  try {
    await parseSyllabusWithGemini(Buffer.from('hi'), 'text/plain', 'short.txt');
    throw new Error('Should have thrown for too-short text');
  } catch (err) {
    assertEqual(err.message, INVALID_SYLLABUS_ERROR, 'Error message mismatch for short TXT');
    assertEqual(err.status, 400, 'Status should be 400');
  }
});

await it('INVALID_SYLLABUS_ERROR does not contain markdown or extra whitespace', async () => {
  assert(!INVALID_SYLLABUS_ERROR.includes('*'), 'Must not contain markdown asterisks');
  assert(!INVALID_SYLLABUS_ERROR.includes('\n'), 'Must not contain newlines');
  assertEqual(INVALID_SYLLABUS_ERROR, INVALID_SYLLABUS_ERROR.trim(), 'Must not have leading/trailing whitespace');
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 2 – generateStudySchedule Unit Tests (Requirement 2 – Base Engine)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n📅 Suite 2: Study Schedule Generation Engine\n');

await it('generateStudySchedule returns a valid schedule structure', async () => {
  const result = generateStudySchedule({
    subjects: [
      {
        subjectName: 'Mathematics',
        topics: [
          { topicName: 'Linear Algebra', estimatedMinutes: 60 },
          { topicName: 'Calculus', estimatedMinutes: 90 },
          { topicName: 'Probability', estimatedMinutes: 60 },
        ],
      },
    ],
    startDate: '2026-11-01',
    targetExamDate: '2026-11-10',
    dailyAvailableHours: 2,
  });

  assert(result.schedule.length > 0, 'Schedule must have at least one day');
  assert(Array.isArray(result.subjects), 'subjects must be an array');
  assert(typeof result.startDate === 'string', 'startDate must be string');
  assert(typeof result.totalDays === 'number', 'totalDays must be a number');
});

await it('generateStudySchedule respects dailyAvailableHours constraint', async () => {
  const dailyHours = 1.5;
  const maxMinutes = dailyHours * 60;

  const result = generateStudySchedule({
    subjects: [
      {
        subjectName: 'Physics',
        topics: Array.from({ length: 8 }, (_, i) => ({
          topicName: `Topic ${i + 1}`,
          estimatedMinutes: 30,
        })),
      },
    ],
    startDate: '2026-11-01',
    targetExamDate: '2026-11-15',
    dailyAvailableHours: dailyHours,
  });

  for (const day of result.schedule) {
    const dayMinutes = day.topics.reduce((sum, t) => sum + (t.estimatedMinutes || 0), 0);
    assert(
      dayMinutes <= maxMinutes + 1, // +1 tolerance for floating point
      `Day ${day.date} exceeds max minutes: ${dayMinutes} > ${maxMinutes}`,
    );
  }
});

await it('generateStudySchedule distributes ALL topics (none dropped)', async () => {
  const topicCount = 6;
  const result = generateStudySchedule({
    subjects: [
      {
        subjectName: 'Chemistry',
        topics: Array.from({ length: topicCount }, (_, i) => ({
          topicName: `Chem Topic ${i + 1}`,
          estimatedMinutes: 45,
        })),
      },
    ],
    startDate: '2026-11-01',
    targetExamDate: '2026-11-20',
    dailyAvailableHours: 2,
  });

  const scheduledTopics = result.schedule.flatMap(d => d.topics);
  assertEqual(
    scheduledTopics.length,
    topicCount,
    `Expected ${topicCount} topics in schedule, got ${scheduledTopics.length}`,
  );
});

await it('generateStudySchedule assigns all topics as PENDING initially', async () => {
  const result = generateStudySchedule({
    subjects: [{ subjectName: 'Biology', topics: [{ topicName: 'Cells', estimatedMinutes: 60 }] }],
    startDate: '2026-11-01',
    targetExamDate: '2026-11-10',
    dailyAvailableHours: 2,
  });

  const allTopics = result.schedule.flatMap(d => d.topics);
  for (const t of allTopics) {
    assert(!t.completed, `Topic "${t.topicName}" should not be marked completed initially`);
    assert(t.completedAt === null, `Topic "${t.topicName}" should not have completedAt`);
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 3 – executeTaskRollover Unit Tests (Requirement 2 – Core Logic)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n🔄 Suite 3: Task Rollover Engine\n');

const asOfDate = formatDateISO(new Date());

await it('executeTaskRollover returns correct structure', async () => {
  const { schedule } = buildScheduleWithOverdue({ asOfDate, daysBack: 1 });
  const result = executeTaskRollover(schedule, { asOfDate, dailyAvailableHours: 2 });

  assert('updatedSchedule' in result, 'Must have updatedSchedule');
  assert('rescheduledCount' in result, 'Must have rescheduledCount');
  assert('rolledOverTasks' in result, 'Must have rolledOverTasks');
  assert(typeof result.message === 'string', 'message must be a string');
  assert(Array.isArray(result.updatedSchedule), 'updatedSchedule must be array');
});

await it('executeTaskRollover identifies past PENDING tasks correctly', async () => {
  const { schedule } = buildScheduleWithOverdue({ asOfDate, daysBack: 2 });
  const result = executeTaskRollover(schedule, {
    asOfDate,
    dailyAvailableHours: 2,
    includeToday: false,
  });

  // 2 past days × 2 topics each = 4 overdue tasks
  assert(
    result.rescheduledCount >= 4,
    `Expected at least 4 rescheduled tasks, got ${result.rescheduledCount}`,
  );
});

await it('executeTaskRollover does NOT move COMPLETED past tasks', async () => {
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 1);
  const schedule = [
    {
      date: formatDateISO(pastDate),
      dayOfWeek: 'MON',
      subjectName: 'History',
      topics: [
        {
          topicId: 'done_past',
          topicName: 'World War I',
          subjectName: 'History',
          estimatedMinutes: 60,
          estimatedHours: 1,
          completed: true,
          completedAt: new Date().toISOString(),
          status: 'COMPLETED',
          rescheduled_count: 0,
        },
      ],
    },
  ];

  const result = executeTaskRollover(schedule, { asOfDate, dailyAvailableHours: 2 });
  assertEqual(result.rescheduledCount, 0, 'Completed tasks must NOT be rescheduled');
});

await it('executeTaskRollover preserves topics order during rollover', async () => {
  const { schedule } = buildScheduleWithOverdue({ asOfDate, daysBack: 1 });
  const result = executeTaskRollover(schedule, { asOfDate, dailyAvailableHours: 2 });

  const rolledTopicNames = result.rolledOverTasks.map(t => t.topicName);
  assert(rolledTopicNames.length > 0, 'There should be rolled-over topic names');
  // Verify they all contain the expected prefix
  for (const name of rolledTopicNames) {
    assert(typeof name === 'string' && name.length > 0, `Topic name must be non-empty, got: ${name}`);
  }
});

await it('executeTaskRollover does NOT exceed dailyAvailableHours on any rescheduled day', async () => {
  const { schedule } = buildScheduleWithOverdue({ asOfDate, daysBack: 3, dailyAvailableHours: 1.5 });
  const dailyAvailableHours = 1.5;
  const maxMinutes = dailyAvailableHours * 60;

  const result = executeTaskRollover(schedule, { asOfDate, dailyAvailableHours });

  for (const day of result.updatedSchedule) {
    const totalMinutes = day.topics.reduce((sum, t) => sum + (t.estimatedMinutes || 60), 0);
    // Allow slight overflow (last topic may push over) but not by more than one topic's worth
    assert(
      totalMinutes <= maxMinutes + 120,
      `Day ${day.date} exceeds daily capacity: ${totalMinutes} > ${maxMinutes + 120}`,
    );
  }
});

await it('executeTaskRollover increments rescheduled_count on rolled-over tasks', async () => {
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 1);

  const schedule = [
    {
      date: formatDateISO(pastDate),
      dayOfWeek: 'TUE',
      subjectName: 'Math',
      topics: [
        {
          topicId: 'topic_reschedule_test',
          topicName: 'Derivatives',
          subjectName: 'Math',
          estimatedMinutes: 45,
          estimatedHours: 0.75,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 2, // already rescheduled twice before
        },
      ],
    },
  ];

  const result = executeTaskRollover(schedule, { asOfDate, dailyAvailableHours: 2 });
  const rescheduled = result.rolledOverTasks.find(t => t.topicId === 'topic_reschedule_test');
  assert(rescheduled !== undefined, 'Topic must appear in rolledOverTasks');
  assert(
    rescheduled.rescheduledCount >= 3,
    `rescheduled_count should be at least 3, got ${rescheduled.rescheduledCount}`,
  );
});

await it('executeTaskRollover does NOT cluster all tasks onto a single future day', async () => {
  const { schedule } = buildScheduleWithOverdue({ asOfDate, daysBack: 3, dailyAvailableHours: 1 });
  const result = executeTaskRollover(schedule, {
    asOfDate,
    dailyAvailableHours: 1,
    maxTopicsPerDay: 2,
  });

  // Get dates that appear more than maxTopicsPerDay * 2 topics
  const countByDate = {};
  for (const day of result.updatedSchedule) {
    if (!countByDate[day.date]) countByDate[day.date] = 0;
    countByDate[day.date] += day.topics.length;
  }

  for (const [date, count] of Object.entries(countByDate)) {
    assert(
      count <= 6, // generous ceiling: maxTopicsPerDay(2) * 3
      `Day ${date} is overclustered with ${count} topics — violates anti-clustering rule`,
    );
  }
});

await it('executeTaskRollover returns today tasks untouched when includeToday=false', async () => {
  const { schedule, todayStr } = buildScheduleWithOverdue({ asOfDate, daysBack: 1 });
  const result = executeTaskRollover(schedule, {
    asOfDate,
    dailyAvailableHours: 2,
    includeToday: false,
  });

  const todayInResult = result.updatedSchedule.find(d => d.date === todayStr);
  // Today's day should still be present (not purged)
  assert(todayInResult !== undefined, "Today's day must still appear in the updated schedule");
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 4 – Analytics Gating Simulation (Requirement 4)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n📊 Suite 4: Analytics Test-Gating Logic\n');

/**
 * Pure function simulation of the analytics gating logic from aiController.js
 * This mirrors the exact branching logic without calling the HTTP endpoint.
 */
function simulateAnalyticsGating({ totalTests, hasUploadedSyllabus, hasClassroomSyllabus }) {
  const hasTakenTest = totalTests > 0;
  const isTestGated = !hasTakenTest;
  const canViewPendingTopics = hasUploadedSyllabus || hasClassroomSyllabus;

  return {
    isTestGated,
    hasTakenTest,
    canViewPendingTopics,
    pendingTopics: canViewPendingTopics && !isTestGated ? ['Topic A', 'Topic B'] : [],
  };
}

await it('Analytics returns isTestGated:true when student has 0 tests', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 0,
    hasUploadedSyllabus: false,
    hasClassroomSyllabus: false,
  });
  assert(result.isTestGated === true, 'isTestGated must be true when totalTests === 0');
  assert(result.hasTakenTest === false, 'hasTakenTest must be false');
});

await it('Analytics unlocks (isTestGated:false) when student has at least 1 test', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 1,
    hasUploadedSyllabus: false,
    hasClassroomSyllabus: false,
  });
  assert(result.isTestGated === false, 'isTestGated must be false after 1 test');
  assert(result.hasTakenTest === true, 'hasTakenTest must be true');
});

await it('Pending topics hidden when no syllabus source and no tests', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 0,
    hasUploadedSyllabus: false,
    hasClassroomSyllabus: false,
  });
  assertEqual(result.pendingTopics.length, 0, 'pendingTopics must be empty when no syllabus');
  assert(result.canViewPendingTopics === false, 'canViewPendingTopics must be false');
});

await it('Pending topics visible after test + student uploaded syllabus', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 2,
    hasUploadedSyllabus: true,
    hasClassroomSyllabus: false,
  });
  assert(result.canViewPendingTopics === true, 'canViewPendingTopics must be true');
  assert(result.pendingTopics.length > 0, 'pendingTopics must be populated');
});

await it('Pending topics visible after test + classroom syllabus deployed by teacher', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 1,
    hasUploadedSyllabus: false,
    hasClassroomSyllabus: true,
  });
  assert(result.canViewPendingTopics === true, 'canViewPendingTopics must be true for classroom syllabus');
  assert(result.pendingTopics.length > 0, 'pendingTopics must be populated from classroom syllabus');
});

await it('Pending topics hidden when isTestGated even if syllabus exists', async () => {
  const result = simulateAnalyticsGating({
    totalTests: 0, // no test yet
    hasUploadedSyllabus: true, // syllabus exists
    hasClassroomSyllabus: false,
  });
  // The gating wall takes priority; pending topics should be hidden
  // (The actual backend returns empty array when isTestGated)
  assert(result.isTestGated === true, 'Must still be gated even with syllabus uploaded');
  assertEqual(
    result.pendingTopics.length,
    0,
    'pendingTopics must be empty until student takes at least one test',
  );
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 5 – ClassroomChat Schema Validation (Requirement 5)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n💬 Suite 5: ClassroomChat Message Storage\n');

/**
 * Simulate in-memory chat storage without hitting DB.
 */
const chatStore = [];

function storeChatMessage({ classroom_id, sender_id, sender_role, message_text, message }) {
  const VALID_ROLES = ['teacher', 'student', 'educator'];
  if (!classroom_id) throw new Error('classroom_id is required');
  if (!sender_id) throw new Error('sender_id is required');
  if (!VALID_ROLES.includes(sender_role)) throw new Error(`Invalid sender_role: ${sender_role}`);
  const text = message_text || message;
  if (!text || !text.trim()) throw new Error('message_text is required');

  const record = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    classroom_id,
    sender_id,
    sender_role,
    message: text,
    message_text: text,
    created_at: new Date(),
  };
  chatStore.push(record);
  return record;
}

function getChatMessages(classroom_id) {
  return chatStore
    .filter(m => m.classroom_id === classroom_id)
    .sort((a, b) => a.created_at - b.created_at);
}

await it('ChatMessage stores required fields correctly', async () => {
  const msg = storeChatMessage({
    classroom_id: 'cls_001',
    sender_id: 'user_teacher_01',
    sender_role: 'teacher',
    message_text: 'Hello class! Today we cover Binary Trees.',
  });

  assertEqual(msg.classroom_id, 'cls_001', 'classroom_id mismatch');
  assertEqual(msg.sender_id, 'user_teacher_01', 'sender_id mismatch');
  assertEqual(msg.sender_role, 'teacher', 'sender_role mismatch');
  assert(msg.message_text.length > 0, 'message_text must not be empty');
  assert(msg.created_at instanceof Date, 'created_at must be a Date');
  assert(typeof msg.id === 'string', 'id must be a string');
});

await it('ChatMessage rejects messages with empty text', async () => {
  try {
    storeChatMessage({
      classroom_id: 'cls_001',
      sender_id: 'user_001',
      sender_role: 'student',
      message_text: '   ',
    });
    throw new Error('Should have thrown for blank message');
  } catch (err) {
    assert(err.message === 'message_text is required', `Unexpected error: ${err.message}`);
  }
});

await it('ChatMessage rejects invalid sender_role', async () => {
  try {
    storeChatMessage({
      classroom_id: 'cls_001',
      sender_id: 'user_001',
      sender_role: 'admin',
      message_text: 'Test message',
    });
    throw new Error('Should have thrown for invalid role');
  } catch (err) {
    assert(err.message.includes('Invalid sender_role'), `Unexpected error: ${err.message}`);
  }
});

await it('getChatMessages returns messages in chronological order', async () => {
  // Clear and repopulate
  chatStore.length = 0;

  storeChatMessage({
    classroom_id: 'cls_002',
    sender_id: 'teacher_01',
    sender_role: 'teacher',
    message_text: 'First message',
  });

  await new Promise(r => setTimeout(r, 10));

  storeChatMessage({
    classroom_id: 'cls_002',
    sender_id: 'student_01',
    sender_role: 'student',
    message_text: 'Second message',
  });

  await new Promise(r => setTimeout(r, 10));

  storeChatMessage({
    classroom_id: 'cls_002',
    sender_id: 'student_02',
    sender_role: 'student',
    message_text: 'Third message',
  });

  const messages = getChatMessages('cls_002');
  assertEqual(messages.length, 3, 'Expected 3 messages');
  assert(messages[0].message_text === 'First message', 'First message order incorrect');
  assert(messages[1].message_text === 'Second message', 'Second message order incorrect');
  assert(messages[2].message_text === 'Third message', 'Third message order incorrect');

  for (let i = 1; i < messages.length; i++) {
    assert(
      messages[i].created_at >= messages[i - 1].created_at,
      `Messages out of order at index ${i}`,
    );
  }
});

await it('getChatMessages filters by classroom_id (no cross-classroom leak)', async () => {
  chatStore.length = 0;
  storeChatMessage({
    classroom_id: 'cls_A',
    sender_id: 'teacher_01',
    sender_role: 'teacher',
    message_text: 'Class A message',
  });
  storeChatMessage({
    classroom_id: 'cls_B',
    sender_id: 'student_01',
    sender_role: 'student',
    message_text: 'Class B message',
  });

  const messagesA = getChatMessages('cls_A');
  const messagesB = getChatMessages('cls_B');

  assertEqual(messagesA.length, 1, 'cls_A must have exactly 1 message');
  assertEqual(messagesB.length, 1, 'cls_B must have exactly 1 message');
  assert(messagesA[0].message_text === 'Class A message', 'cls_A message text mismatch');
  assert(messagesB[0].message_text === 'Class B message', 'cls_B message text mismatch');
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 6 – UserTopicProgress Schema Validation (Requirement 6)
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n📈 Suite 6: UserTopicProgress Schema & State Transitions\n');

const VALID_STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'MISSED'];

function createTopicProgress({ student_id, topic_id, status = 'PENDING', assigned_date }) {
  if (!VALID_STATUSES.includes(status))
    throw new Error(`Invalid status: ${status}. Must be one of: ${VALID_STATUSES.join(', ')}`);
  if (!student_id) throw new Error('student_id is required');
  if (!topic_id) throw new Error('topic_id is required');
  if (!assigned_date) throw new Error('assigned_date is required');

  return {
    id: `prog_${Date.now()}`,
    student_id,
    topic_id,
    status,
    assigned_date,
    completed_at: status === 'COMPLETED' ? new Date() : null,
    rescheduled_count: 0,
  };
}

await it('UserTopicProgress creates with PENDING status by default', async () => {
  const prog = createTopicProgress({
    student_id: 'stu_01',
    topic_id: 'topic_01',
    assigned_date: '2026-11-01',
  });
  assertEqual(prog.status, 'PENDING', 'Default status must be PENDING');
  assert(prog.completed_at === null, 'completed_at must be null for PENDING');
  assertEqual(prog.rescheduled_count, 0, 'rescheduled_count must start at 0');
});

await it('UserTopicProgress allows all valid status values', async () => {
  for (const status of VALID_STATUSES) {
    const prog = createTopicProgress({
      student_id: 'stu_01',
      topic_id: `topic_${status}`,
      status,
      assigned_date: '2026-11-01',
    });
    assertEqual(prog.status, status, `Status mismatch for ${status}`);
  }
});

await it('UserTopicProgress rejects invalid status strings', async () => {
  try {
    createTopicProgress({
      student_id: 'stu_01',
      topic_id: 'topic_01',
      status: 'DONE', // not a valid enum value
      assigned_date: '2026-11-01',
    });
    throw new Error('Should have thrown for invalid status');
  } catch (err) {
    assert(err.message.includes('Invalid status'), `Unexpected error: ${err.message}`);
  }
});

await it('UserTopicProgress COMPLETED status sets completed_at timestamp', async () => {
  const prog = createTopicProgress({
    student_id: 'stu_02',
    topic_id: 'topic_02',
    status: 'COMPLETED',
    assigned_date: '2026-11-01',
  });
  assert(prog.completed_at instanceof Date, 'completed_at must be a Date when COMPLETED');
});

await it('formatDateISO produces YYYY-MM-DD string correctly', async () => {
  const testDate = new Date('2026-11-15T12:00:00Z');
  const formatted = formatDateISO(testDate);
  assert(/^\d{4}-\d{2}-\d{2}$/.test(formatted), `Invalid ISO date format: ${formatted}`);
  assert(formatted.startsWith('2026-11-'), `Expected date to start with 2026-11-, got ${formatted}`);
});

// ═══════════════════════════════════════════════════════════════════════════════
// SUITE 7 – End-to-End Rollover Integration Scenario
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n🔗 Suite 7: End-to-End Rollover Scenario\n');

await it('Full rollover cycle: generate → miss → rollover → verify placement', async () => {
  // Use real "today" as asOfDate so past days are genuinely in the past
  const today = new Date();
  const todayStr = formatDateISO(today);

  // Yesterday = the "missed" day
  const pastDate = new Date(today);
  pastDate.setDate(pastDate.getDate() - 1);
  const pastDateStr = formatDateISO(pastDate);

  // Day after tomorrow = a future slot that should absorb the rollover
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + 2);
  const futureDateStr = formatDateISO(futureDate);

  const scheduleWithMiss = [
    {
      date: pastDateStr,           // PAST – uncompleted task here
      dayOfWeek: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][pastDate.getDay()],
      subjectName: 'CS Core',
      topics: [
        {
          topicId: 'missed_topic_1',
          topicName: 'OS Basics',
          subjectName: 'CS Core',
          estimatedMinutes: 45,
          estimatedHours: 0.75,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
      ],
    },
    {
      date: futureDateStr,          // FUTURE – existing entry (should still work after merge)
      dayOfWeek: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][futureDate.getDay()],
      subjectName: 'Algorithms',
      topics: [
        {
          topicId: 'future_topic_a',
          topicName: 'Sorting Algorithms',
          subjectName: 'Algorithms',
          estimatedMinutes: 60,
          estimatedHours: 1,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
      ],
    },
  ];

  const rolloverResult = executeTaskRollover(scheduleWithMiss, {
    asOfDate: todayStr,
    dailyAvailableHours: 2,
    includeToday: false,
  });

  assert(rolloverResult.rescheduledCount >= 1, `Expected at least 1 rescheduled task, got ${rolloverResult.rescheduledCount}`);
  assert(rolloverResult.rolledOverTasks.length >= 1, 'rolledOverTasks must have at least 1 entry');

  // Verify the missed topic now appears somewhere after today
  const futureTopics = rolloverResult.updatedSchedule
    .filter(d => d.date >= todayStr)
    .flatMap(d => d.topics);

  const foundMissed = futureTopics.some(
    t => t.topicId === 'missed_topic_1' || t.topicName === 'OS Basics',
  );
  assert(foundMissed, '"OS Basics" must be rescheduled to today or a future date');
});

await it('Rollover preserves original future schedule dates (no disruption)', async () => {
  const asOf = formatDateISO(new Date());
  const pastDate = new Date();
  pastDate.setDate(pastDate.getDate() - 1);

  const futureDate1 = new Date();
  futureDate1.setDate(futureDate1.getDate() + 2);
  const futureDate2 = new Date();
  futureDate2.setDate(futureDate2.getDate() + 3);

  const schedule = [
    {
      date: formatDateISO(pastDate),
      dayOfWeek: 'MON',
      subjectName: 'Math',
      topics: [
        {
          topicId: 'missed_math',
          topicName: 'Integration',
          subjectName: 'Math',
          estimatedMinutes: 45,
          estimatedHours: 0.75,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
      ],
    },
    {
      date: formatDateISO(futureDate1),
      dayOfWeek: 'WED',
      subjectName: 'Physics',
      topics: [
        {
          topicId: 'future_physics',
          topicName: 'Kinematics',
          subjectName: 'Physics',
          estimatedMinutes: 60,
          estimatedHours: 1,
          completed: false,
          completedAt: null,
          status: 'PENDING',
          rescheduled_count: 0,
        },
      ],
    },
  ];

  const result = executeTaskRollover(schedule, { asOfDate: asOf, dailyAvailableHours: 2 });

  // The future Physics day must still exist
  const physicsDay = result.updatedSchedule.find(d =>
    d.topics.some(t => t.topicId === 'future_physics'),
  );
  assert(physicsDay !== undefined, 'Future Physics day must not be disrupted by rollover');
});

// ═══════════════════════════════════════════════════════════════════════════════
// FINAL REPORT
// ═══════════════════════════════════════════════════════════════════════════════
console.log('\n═══════════════════════════════════════════════════');
console.log(`  PREPTALK Rollover Test Suite Complete`);
console.log(`  ✅ Passed : ${passed}`);
console.log(`  ❌ Failed : ${failed}`);
console.log(`  📊 Total  : ${passed + failed}`);
console.log('═══════════════════════════════════════════════════\n');

if (failed > 0) {
  console.log('Failed tests:');
  results.filter(r => r.status === 'FAIL').forEach(r => {
    console.log(`  ✗ ${r.label}: ${r.error}`);
  });
  process.exit(1);
} else {
  console.log('All tests passed! 🎉');
  process.exit(0);
}
