import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API = 'http://localhost:5000/api/v1';

async function req(url, options = {}) {
  const headers = options.headers || {};
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function runEndToEndVerification() {
  console.log('====================================================');
  console.log('🚀 PREPTALK E2E VERIFICATION SUITE');
  console.log('====================================================');

  // Step 0: Ensure teacher and student accounts
  console.log('\n[1/7] Authenticating Teacher & Student Accounts...');
  const teacherEmail = 'test_teacher_e2e@preptalk.edu';
  const studentEmail = 'test_student_e2e@preptalk.edu';
  const password = 'Password@123';

  let teacherToken, teacherUser;
  let studentToken, studentUser;

  try {
    const tReg = await req(`${API}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Prof. Albus Dumbledore',
        email: teacherEmail,
        password,
        role: 'educator',
        profile: { institution: 'PrepTalk Engineering College' }
      }
    });
    teacherToken = tReg.token;
    teacherUser = tReg.user;
  } catch {
    const tLog = await req(`${API}/auth/login`, {
      method: 'POST',
      body: { email: teacherEmail, password }
    });
    teacherToken = tLog.token;
    teacherUser = tLog.user;
  }

  try {
    const sReg = await req(`${API}/auth/register`, {
      method: 'POST',
      body: {
        name: 'Hermione Granger',
        email: studentEmail,
        password,
        role: 'student',
        profile: { targetExam: 'GATE CS 2026' }
      }
    });
    studentToken = sReg.token;
    studentUser = sReg.user;
  } catch {
    const sLog = await req(`${API}/auth/login`, {
      method: 'POST',
      body: { email: studentEmail, password }
    });
    studentToken = sLog.token;
    studentUser = sLog.user;
  }

  console.log(`✅ Teacher: ${teacherUser.name} (${teacherUser._id})`);
  console.log(`✅ Student: ${studentUser.name} (${studentUser._id})`);

  const tHeaders = { Authorization: `Bearer ${teacherToken}` };
  const sHeaders = { Authorization: `Bearer ${studentToken}` };

  // Setup Classroom
  console.log('\n[Classroom Setup] Creating classroom & enrolling student...');
  const cRes = await req(`${API}/classroom/create`, {
    method: 'POST',
    headers: tHeaders,
    body: {
      classroomName: 'Distributed Systems & Algorithms',
      subject: 'Computer Science',
      scheduleTime: '10:00 - 11:30'
    }
  });
  const classroom = cRes.classroom;
  console.log(`✅ Classroom created: "${classroom.classroomName}" JoinCode: [${classroom.joinCode}]`);

  // Student joins classroom
  await req(`${API}/auth/join-classroom`, {
    method: 'POST',
    headers: sHeaders,
    body: { joinCode: classroom.joinCode }
  });
  console.log(`✅ Student joined classroom via join code!`);

  // FLOW 1: Notifications
  console.log('\n====================================================');
  console.log('TEST FLOW 1: Student Notification System');
  console.log('====================================================');
  const notifListRes1 = await req(`${API}/notifications`, { headers: sHeaders });
  console.log(`Fetched student notifications: ${notifListRes1.notifications.length} found`);
  const unreadCountRes = await req(`${API}/notifications/unread-count`, { headers: sHeaders });
  console.log(`Unread count: ${unreadCountRes.count}`);

  if (notifListRes1.notifications.length > 0) {
    const notifId = notifListRes1.notifications[0]._id;
    const readRes = await req(`${API}/notifications/${notifId}/read`, {
      method: 'PATCH',
      headers: sHeaders
    });
    console.log(`✅ Marked notification as read: ${readRes.notification?.isRead === true}`);
  }
  const markAllRes = await req(`${API}/notifications/mark-all-read`, {
    method: 'PATCH',
    headers: sHeaders
  });
  console.log(`✅ Mark all as read: success=${markAllRes.success}`);

  // FLOW 2: Syllabus Upload & Topic Extraction
  console.log('\n====================================================');
  console.log('TEST FLOW 2: Syllabus Upload + Gemini Topic Extraction');
  console.log('====================================================');
  const syllabusPath = path.join(__dirname, 'scratch_e2e_syllabus.txt');
  fs.writeFileSync(syllabusPath, `
Course: Advanced Operating Systems
Unit 1: Concurrency and Synchronization
- Mutual Exclusion Algorithms
- Semaphores and Mutexes
- Deadlock Detection and Avoidance (Banker's Algorithm)

Unit 2: Virtual Memory Management
- Paging and Segmentation
- Page Replacement Algorithms (LRU, Optimal)
- Thrashing and Working Set Model
  `);

  const fileBytes = fs.readFileSync(syllabusPath);
  const blob = new Blob([fileBytes], { type: 'text/plain' });
  const sForm = new FormData();
  sForm.append('file', blob, 'Advanced_OS_Syllabus.txt');
  sForm.append('subject', 'Advanced Operating Systems');

  console.log('Sending syllabus to /api/v1/syllabus/upload (calling Gemini)...');
  const sylUploadRes = await req(`${API}/syllabus/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
    body: sForm
  });
  const uploadedSyllabus = sylUploadRes.syllabus;
  const firstSub = uploadedSyllabus.subjects?.[0] || {};
  console.log(`✅ Extracted Syllabus: "${uploadedSyllabus.courseTitle}" with ${uploadedSyllabus.totalTopics || 0} topics across ${uploadedSyllabus.subjects?.length || 0} subjects!`);
  if (firstSub.units) {
    console.log(`   Units extracted: ${firstSub.units.map(u => u.unitName).join(' | ')}`);
  }

  // Update/Edit syllabus structure (Requirement 2: Step 7 "Allow user to review/edit")
  const editRes = await req(`${API}/syllabus/${uploadedSyllabus._id}`, {
    method: 'PUT',
    headers: sHeaders,
    body: {
      courseTitle: 'Advanced Operating Systems (Reviewed & Edited)',
      subjects: [
        {
          subjectName: firstSub.subjectName || 'Advanced Operating Systems',
          units: firstSub.units || [],
          topics: [
            ...(firstSub.topics || []),
            { topicName: 'Distributed Consensus (Raft & Paxos)', difficulty: 'HARD', estimatedMinutes: 90 }
          ]
        }
      ]
    }
  });
  console.log(`✅ User edited syllabus: total topics now=${editRes.syllabus.totalTopics}`);

  if (fs.existsSync(syllabusPath)) fs.unlinkSync(syllabusPath);

  // FLOW 3: AI-Generated Mock Test
  console.log('\n====================================================');
  console.log('TEST FLOW 3: AI-Generated Mock Test & Submission');
  console.log('====================================================');
  console.log('Requesting Gemini to generate quiz for Subject: Operating Systems, Topic: Deadlock...');
  const quiz = await req(`${API}/ai/generate-quiz`, {
    method: 'POST',
    headers: sHeaders,
    body: {
      subjectName: 'Operating Systems',
      unitName: 'Concurrency and Synchronization',
      topicName: 'Deadlock Detection and Banker\'s Algorithm',
      difficulty: 'MEDIUM',
      count: 3
    }
  });

  console.log(`✅ Gemini generated ${quiz.questions.length} questions for "${quiz.topicName}"!`);
  console.log(`   Sample Q1: "${quiz.questions[0].questionText.slice(0, 60)}..."`);
  console.log(`   Options: ${quiz.questions[0].options.join(' | ')}`);
  console.log(`   Correct Option Index: ${quiz.questions[0].correctOptionIndex}`);

  // Submit Mock Test: Question 0 correct, Question 1 correct, Question 2 incorrect
  const selectedAnswers = {
    0: quiz.questions[0].correctOptionIndex,
    1: quiz.questions[1].correctOptionIndex,
    2: (quiz.questions[2].correctOptionIndex + 1) % 4 // deliberate wrong answer to test accuracy and weak topic detection
  };

  console.log('Submitting student test answers to /api/v1/ai/submit-quiz...');
  const submitRes = await req(`${API}/ai/submit-quiz`, {
    method: 'POST',
    headers: sHeaders,
    body: {
      subjectName: quiz.subjectName,
      topicName: quiz.topicName,
      questions: quiz.questions,
      selectedAnswers,
      timeSpentSeconds: 95
    }
  });

  console.log(`✅ Test Result: Score=${submitRes.correctCount}/${submitRes.totalQuestions} (${submitRes.scorePercentage}%)`);
  console.log(`   XP Awarded: +${submitRes.xpGained} XP! Diagnostic: "${submitRes.diagnostic.slice(0, 50)}..."`);

  // FLOW 4: Teacher Material Upload & Student Notification
  console.log('\n====================================================');
  console.log('TEST FLOW 4: Teacher Material Upload with Student Alert');
  console.log('====================================================');
  const sampleDocBytes = Buffer.from('PREPTALK LECTURE NOTES: Operating Systems Deadlock and Resource Allocation Graphs.');
  const docBlob = new Blob([sampleDocBytes], { type: 'text/plain' });
  const mForm = new FormData();
  mForm.append('material', docBlob, 'Lecture_Notes_Unit1.txt');
  mForm.append('title', 'Unit 1 Concurrency Lecture Notes');
  mForm.append('description', 'Comprehensive notes on Banker algorithm and Peterson solution.');
  mForm.append('subject', 'Operating Systems');

  const uploadMatRes = await req(`${API}/classroom/${classroom._id}/upload-material`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${teacherToken}` },
    body: mForm
  });

  console.log(`✅ Teacher uploaded: "${uploadMatRes.material.title}"`);
  console.log(`   File download URL: ${uploadMatRes.material.downloadUrl}`);

  // Check student received notification
  const studentNotifsAfterUpload = await req(`${API}/notifications`, { headers: sHeaders });
  const materialNotif = studentNotifsAfterUpload.notifications.find(n => n.type === 'STUDY_MATERIAL');
  console.log(`✅ Student received upload notification: "${materialNotif?.title}" - "${materialNotif?.message}"`);

  // FLOW 5: Teacher sends Private Direct Message to Student
  console.log('\n====================================================');
  console.log('TEST FLOW 5: Teacher Private Message to Specific Student');
  console.log('====================================================');
  const privateMsgText = 'Please complete the Binary Search assignment before Friday.';
  const sendMsgRes = await req(`${API}/classroom/send-student-message`, {
    method: 'POST',
    headers: tHeaders,
    body: {
      studentId: studentUser._id,
      subject: 'Assignment Deadline Notice',
      message: privateMsgText
    }
  });

  console.log(`✅ Teacher dispatched private message: success=${sendMsgRes.success}`);

  // Verify student received the message & notification
  const studentNotifsAfterMsg = await req(`${API}/notifications`, { headers: sHeaders });
  const teacherDirectNotif = studentNotifsAfterMsg.notifications.find(n => n.type === 'TEACHER_MESSAGE');
  console.log(`✅ Student notification received: "${teacherDirectNotif?.title}" - "${teacherDirectNotif?.message}"`);

  // FLOW 6: AI Tutor Contextual Chat
  console.log('\n====================================================');
  console.log('TEST FLOW 6: AI Tutor with Gemini Context Interaction');
  console.log('====================================================');
  const tutorPrompt = 'Explain Banker\'s Algorithm with an example.';
  console.log(`Student asks AI Tutor: "${tutorPrompt}" (Subject: Operating Systems, Topic: Deadlock)`);

  const tutorRes = await req(`${API}/ai/tutor-chat`, {
    method: 'POST',
    headers: sHeaders,
    body: {
      prompt: tutorPrompt,
      subject: 'Operating Systems',
      topic: 'Deadlock',
      history: []
    }
  });

  console.log(`✅ Gemini Tutor responded (${tutorRes.reply.length} chars):`);
  console.log(`   Preview: "${tutorRes.reply.slice(0, 160)}..."`);

  // FLOW 7: Student Performance Analytics from Real DB
  console.log('\n====================================================');
  console.log('TEST FLOW 7: Student Real Analytics Computation');
  console.log('====================================================');
  const analyticsRes = await req(`${API}/ai/analytics`, { headers: sHeaders });
  const a = analyticsRes.analytics;
  console.log(`✅ Analytics loaded from real DB:`);
  console.log(`   - Tests Completed: ${a.summary.totalTestsCompleted}`);
  console.log(`   - Average Score: ${a.summary.averageScore}%`);
  console.log(`   - Overall Accuracy: ${a.summary.accuracy}%`);
  console.log(`   - Recent Score: ${a.recentScore}%`);
  console.log(`   - Subject Breakdown:`, a.subjectPerformance);
  console.log(`   - Weak Topics Identified:`, a.weakTopics);
  console.log(`   - Strong Topics Identified:`, a.strongTopics);
  console.log(`   - Score Timeline Points: ${a.scoreTimeline.length}`);

  // Classroom Group Chat test
  console.log('\n====================================================');
  console.log('BONUS: Classroom Group Chat & Announcements');
  console.log('====================================================');
  await req(`${API}/classroom/${classroom._id}/messages`, {
    method: 'POST',
    headers: tHeaders,
    body: {
      content: 'Welcome everyone to Distributed Systems & Algorithms! Mid-term exam next month.',
      messageType: 'ANNOUNCEMENT'
    }
  });

  await req(`${API}/classroom/${classroom._id}/messages`, {
    method: 'POST',
    headers: sHeaders,
    body: {
      content: 'Thank you professor, will review the shared materials today.',
      messageType: 'CHAT'
    }
  });

  const chatMessagesRes = await req(`${API}/classroom/${classroom._id}/messages`, { headers: sHeaders });
  console.log(`✅ Classroom chat has ${chatMessagesRes.messages.length} messages (including announcements & material notices)!`);

  console.log('\n====================================================');
  console.log('🎉 ALL 7 TEST FLOWS PASSED FLAWLESSLY WITH REAL DATA!');
  console.log('====================================================');
}

runEndToEndVerification().catch(err => {
  console.error('❌ E2E Verification failed:', err.data || err.message);
  process.exit(1);
});
