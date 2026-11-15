// Comprehensive Automated Backend API & Engine Verification Test Suite
import app from '../src/server.js';

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api/v1`;

async function runTests() {
  // Give server 800ms to initialize database connection
  await new Promise(resolve => setTimeout(resolve, 800));

  console.log('🧪 Starting PREPTALK AI Backend Integration Tests...\n');
  let testsPassed = 0;
  let totalTests = 0;

  async function assertTest(name, fn) {
    totalTests++;
    try {
      await fn();
      console.log(`✅ [PASS] ${name}`);
      testsPassed++;
    } catch (err) {
      console.error(`❌ [FAIL] ${name}:`, err.message);
    }
  }

  let studentToken = '';
  let educatorToken = '';
  let generatedSyllabusId = '';
  let firstTaskId = '';
  let generatedClassroomId = '';

  // 1. Health Check
  await assertTest('API Health Check', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    if (data.status !== 'online') throw new Error('Health check status is not online');
  });

  // 2. Register Student
  const testStudentEmail = `student_${Date.now()}@example.com`;
  await assertTest('Student Registration', async () => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: testStudentEmail,
        password: 'Password123!',
        role: 'student'
      })
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error(data.error || 'Token missing');
    studentToken = data.token;
  });

  // 3. Login Student
  await assertTest('Student Login', async () => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testStudentEmail,
        password: 'Password123!'
      })
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error(data.error || 'Login failed');
  });

  // 4. Register Educator
  const testEducatorEmail = `educator_${Date.now()}@example.com`;
  await assertTest('Educator Registration', async () => {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Professor Davis',
        email: testEducatorEmail,
        password: 'Password123!',
        role: 'educator'
      })
    });
    const data = await res.json();
    if (!data.success || !data.token) throw new Error(data.error || 'Token missing');
    educatorToken = data.token;
  });

  // 5. Syllabus Upload (Multipart File Simulation)
  await assertTest('Syllabus Ingestion & AI Parsing', async () => {
    const sampleText = 'Syllabus: Advanced Algorithms\nModule 1: Binary Search Trees and Balancing\nModule 2: Graph Traversals and Shortest Paths\nModule 3: Dynamic Programming';
    const blob = new Blob([sampleText], { type: 'application/pdf' });
    const formData = new FormData();
    formData.append('file', blob, 'sample_syllabus.pdf');

    const res = await fetch(`${BASE_URL}/syllabus/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` },
      body: formData
    });
    const data = await res.json();
    if (!data.success || !data.syllabus?._id) throw new Error(data.error || 'Failed to parse syllabus');
    generatedSyllabusId = data.syllabus._id;
  });

  // 6. Generate Study Schedule
  await assertTest('Adaptive Study Schedule Generation', async () => {
    const res = await fetch(`${BASE_URL}/planner/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        syllabusId: generatedSyllabusId,
        startDate: '2026-09-20',
        targetExamDate: '2026-10-25'
      })
    });
    const data = await res.json();
    if (!data.success || !data.planner?.schedule?.length) throw new Error(data.error || 'Schedule missing');
  });

  // 7. Get Today Tasks
  await assertTest('Fetch Today Scheduled Tasks', async () => {
    const res = await fetch(`${BASE_URL}/planner/today`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.tasks)) throw new Error('Tasks array missing');
    if (data.tasks.length > 0) {
      firstTaskId = data.tasks[0]._id || data.tasks[0].taskId;
    }
  });

  // 8. Toggle Task & Gamification (+50 XP)
  if (firstTaskId) {
    await assertTest('Toggle Task Completion & +50 XP Award', async () => {
      const res = await fetch(`${BASE_URL}/planner/toggle-task`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${studentToken}`
        },
        body: JSON.stringify({ taskId: firstTaskId })
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Toggle failed');
      if (data.userXp < 150) throw new Error(`Expected at least 150 XP, got ${data.userXp}`);
    });
  }

  // 9. Reschedule Overdue Tasks
  await assertTest('Reschedule Overdue Study Topics', async () => {
    const res = await fetch(`${BASE_URL}/planner/reschedule`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Reschedule failed');
  });

  // 10. AI Tutor Chat
  await assertTest('AI Socratic Tutor Chatbot', async () => {
    const res = await fetch(`${BASE_URL}/ai/tutor-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        prompt: 'Explain how Binary Search Trees maintain order during insertion.'
      })
    });
    const data = await res.json();
    if (!data.success || !data.reply) throw new Error(data.error || 'AI Tutor reply missing');
  });

  // 11. Generate 12-Question MCQ Quiz
  let quizQuestions = [];
  await assertTest('Dynamic 12-Question Practice Quiz Generation', async () => {
    const res = await fetch(`${BASE_URL}/ai/generate-quiz`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        subjectName: 'Computer Science',
        topicName: 'Binary Search Trees',
        count: 12
      })
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.questions) || data.questions.length !== 12) {
      throw new Error(`Expected 12 questions, got ${data.questions?.length}`);
    }
    quizQuestions = data.questions;
  });

  // 12. Submit Quiz & Diagnostic Breakdown
  await assertTest('Submit Quiz with Score & Diagnostics Calculation', async () => {
    const answers = {};
    quizQuestions.forEach((q, idx) => {
      // Pick correct answer for first 10, incorrect for last 2
      answers[idx] = idx < 10 ? q.correctOptionIndex : (q.correctOptionIndex + 1) % 4;
    });

    const res = await fetch(`${BASE_URL}/ai/submit-quiz`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        subjectName: 'Computer Science',
        topicName: 'Binary Search Trees',
        questions: quizQuestions,
        selectedAnswers: answers,
        timeSpentSeconds: 420
      })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Quiz submission failed');
    if (data.correctCount !== 10) throw new Error(`Expected 10 correct answers, got ${data.correctCount}`);
    if (!data.analyticsComparison?.userScore) throw new Error('Missing comparison analytics');
  });

  // 13. Class Leaderboard Ranking
  await assertTest('Class Leaderboard Rankings Computation', async () => {
    const res = await fetch(`${BASE_URL}/gamification/leaderboard`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    const data = await res.json();
    if (!data.success || !Array.isArray(data.leaderboard)) throw new Error('Leaderboard missing');
    if (data.leaderboard.length === 0) throw new Error('Leaderboard is empty');
  });

  // 14. Educator Classroom Creation & Metrics
  await assertTest('Educator Classroom Creation & At-Risk Metrics', async () => {
    const res = await fetch(`${BASE_URL}/classroom/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${educatorToken}`
      },
      body: JSON.stringify({
        name: 'Distributed Systems & Algorithms 2026',
        subject: 'Computer Science',
        scheduleTime: '10:00 - 11:30'
      })
    });
    const data = await res.json();
    if (!data.success || !data.classroom?.joinCode) throw new Error(data.error || 'Classroom creation failed');
    generatedClassroomId = data.classroom._id;

    // Fetch metrics
    const metricsRes = await fetch(`${BASE_URL}/classroom/metrics?classroomId=${generatedClassroomId}`, {
      headers: { Authorization: `Bearer ${educatorToken}` }
    });
    const metricsData = await metricsRes.json();
    if (!metricsData.success || !Array.isArray(metricsData.students)) {
      throw new Error(metricsData.error || 'Metrics students roster missing');
    }
  });

  // 15. Student Join Classroom
  await assertTest('Student Join Classroom with Join Code', async () => {
    // Get joinCode from created classroom
    const classRes = await fetch(`${BASE_URL}/classroom/my-classrooms`, {
      headers: { Authorization: `Bearer ${educatorToken}` }
    });
    const classData = await classRes.json();
    const joinCode = classData.classrooms?.[0]?.joinCode;
    if (!joinCode) throw new Error('Join code not found');

    const joinRes = await fetch(`${BASE_URL}/auth/join-classroom`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({ joinCode })
    });
    const joinData = await joinRes.json();
    if (!joinData.success) throw new Error(joinData.error || 'Join classroom failed');
  });

  // 16. Update Student Profile (PATCH /auth/me)
  await assertTest('Update User Profile (PATCH /auth/me)', async () => {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        name: 'Jordan Lee Updated',
        targetExam: 'GRE 2026',
        dailyAvailableHours: 3
      })
    });
    const data = await res.json();
    if (!data.success || data.user?.name !== 'Jordan Lee Updated') {
      throw new Error(data.error || 'User profile update failed');
    }
  });


  console.log(`\n========================================`);
  console.log(`🎉 TEST RUN COMPLETE: ${testsPassed}/${totalTests} TESTS PASSED`);
  console.log(`========================================\n`);

  if (testsPassed !== totalTests) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
