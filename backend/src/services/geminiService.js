import { GoogleGenAI } from '@google/genai';

const getApiKey = () => process.env.GEMINI_API_KEY || '';

// Priority candidate models for live Gemini execution with automatic failover
const CANDIDATE_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash'
];

/**
 * Execute Gemini prompt with candidate model fallbacks and retry logic
 */
async function executeGeminiWithFallback(fn) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError = null;

  for (const model of CANDIDATE_MODELS) {
    try {
      return await fn(ai, model);
    } catch (err) {
      lastError = err;
      const status = err.status || err.statusCode || (err.error && err.error.code);
      console.warn(`[Gemini] Model ${model} encountered error (${status || err.message}). Attempting candidate fallback...`);
      // If 404 or 503, continue to next candidate
      if (status === 404 || status === 503 || status === 429) {
        continue;
      }
      // For parse or client payload issues, throw or continue
      continue;
    }
  }

  throw lastError || new Error('All Gemini candidate models were unavailable.');
}

/**
 * Parses syllabus document (PDF/Image/TXT) using Gemini multimodal or text API.
 * Returns hierarchical structure: Subjects -> Units -> Topics with durations and difficulties.
 * Implements strict OCR & validation guardrails: rejects non-syllabus images and files.
 */
export const parseSyllabusWithGemini = async (fileBuffer, mimeType, originalFilename = 'syllabus.pdf') => {
  const INVALID_SYLLABUS_ERROR = 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.';

  if (!fileBuffer || fileBuffer.length === 0) {
    const err = new Error(INVALID_SYLLABUS_ERROR);
    err.status = 400;
    throw err;
  }

  const isTextFile = mimeType === 'text/plain' || originalFilename.toLowerCase().endsWith('.txt');
  const isDocFile = originalFilename.toLowerCase().endsWith('.doc') || originalFilename.toLowerCase().endsWith('.docx');
  const isImageFile = (mimeType && mimeType.startsWith('image/')) || /\.(png|jpe?g|webp|gif|bmp)$/i.test(originalFilename);

  // If text file, ensure it has meaningful content
  if (isTextFile) {
    const txt = fileBuffer.toString('utf-8').trim();
    if (txt.length < 15) {
      const err = new Error(INVALID_SYLLABUS_ERROR);
      err.status = 400;
      throw err;
    }
  }

  try {
    console.log(`[Gemini] Ingesting syllabus: ${originalFilename} (${mimeType})...`);

    const result = await executeGeminiWithFallback(async (ai, model) => {
      const prompt = `You are a curriculum verification and syllabus parsing engine.
TASK 1: OCR & VALIDATION GUARDRAIL
Carefully evaluate if the provided document, image, or text is a genuine academic syllabus, curriculum outline, course module breakdown, or study topic list.
If the content is NOT a syllabus (e.g. personal photo, selfie, animal, random object, receipt, landscape, meme, generic conversational text, or an unreadable/blurry/corrupted image):
You MUST set "isValidSyllabus": false.

TASK 2: EXTRACTION (Only if isValidSyllabus is true)
Extract the course title, subjects, units, and granular topics with subtopics, estimatedMinutes (30-120), and difficulty (EASY, MEDIUM, or HARD).

STRICT OUTPUT FORMAT (JSON only, no markdown):
{
  "isValidSyllabus": true,
  "courseTitle": "Course Name",
  "subjects": [
    {
      "subjectName": "Subject Name",
      "units": [
        {
          "unitName": "Unit 1: Name",
          "chapter": "Chapter 1",
          "topics": [
            {
              "topicName": "Topic Name",
              "subtopics": ["Subtopic 1", "Subtopic 2"],
              "estimatedMinutes": 60,
              "difficulty": "MEDIUM"
            }
          ]
        }
      ],
      "topics": []
    }
  ]
}

If NOT a valid syllabus, return STRICTLY:
{
  "isValidSyllabus": false,
  "error": "Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.",
  "subjects": []
}`;

      let contents;
      if (isTextFile) {
        const textContent = fileBuffer.toString('utf-8');
        contents = [
          { text: `Here is the syllabus text content:\n\n${textContent.slice(0, 50000)}\n\n${prompt}` }
        ];
      } else if (isDocFile) {
        const rawText = fileBuffer.toString('latin1').replace(/[^\x20-\x7E\t\n\r]/g, ' ');
        contents = [
          { text: `Here is the extracted document text content:\n\n${rawText.slice(0, 30000)}\n\n${prompt}` }
        ];
      } else {
        // PDF or Image
        contents = [
          {
            inlineData: {
              data: fileBuffer.toString('base64'),
              mimeType: mimeType || (isImageFile ? 'image/jpeg' : 'application/pdf')
            }
          },
          { text: prompt }
        ];
      }

      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const raw = response.text?.trim() || '';
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (parsed.isValidSyllabus === false) {
        const err = new Error(INVALID_SYLLABUS_ERROR);
        err.status = 400;
        throw err;
      }

      if (parsed && Array.isArray(parsed.subjects) && parsed.subjects.length > 0) {
        // Ensure units and topics are populated
        parsed.subjects.forEach(sub => {
          if (!sub.units || sub.units.length === 0) {
            sub.units = [
              {
                unitName: 'Unit 1: Core Foundation',
                chapter: 'Chapter 1',
                topics: sub.topics || []
              }
            ];
          }
          if (!sub.topics || sub.topics.length === 0) {
            sub.topics = sub.units.flatMap(u => u.topics || []);
          }
        });
        return parsed;
      }
      const err = new Error(INVALID_SYLLABUS_ERROR);
      err.status = 400;
      throw err;
    });

    console.log(`[Gemini] Syllabus extraction succeeded for ${originalFilename} with ${result.subjects.length} subjects!`);
    return result;
  } catch (err) {
    if (err.message === INVALID_SYLLABUS_ERROR || err.status === 400) {
      throw err;
    }

    // Check if valid text format for text uploads
    if (isTextFile) {
      const textResult = parseTextSyllabusIfValid(fileBuffer);
      if (textResult) return textResult;
    }

    console.warn(`[Gemini] Extraction failed (${err.message}). Rejecting invalid syllabus content.`);
    const validationErr = new Error(INVALID_SYLLABUS_ERROR);
    validationErr.status = 400;
    throw validationErr;
  }
};

/**
 * Interactive Socratic AI Doubt Tutor Chat with Subject & Topic context awareness
 */
export const chatWithAITutor = async (prompt, history = [], context = {}) => {
  try {
    const { subject = '', topic = '', incorrectQuestion = null } = context;

    let systemContext = 'You are PREPTALK AI Tutor, an encouraging, academically rigorous Socratic study assistant.';
    if (subject) systemContext += ` Current Subject: "${subject}".`;
    if (topic) systemContext += ` Current Topic: "${topic}".`;

    if (incorrectQuestion) {
      systemContext += ` The student made an error on this test question: "${incorrectQuestion.questionText}". Selected answer: "${incorrectQuestion.selectedAnswer}". Correct answer: "${incorrectQuestion.correctAnswer}". Guide them to understand WHY the correct answer is right and clarify their misconception.`;
    }

    systemContext += ' Provide clear explanations, intuitive analogies, concrete examples, and quick check-for-understanding questions. Format your response with clean markdown, bullet points, and code snippets where relevant.';

    const reply = await executeGeminiWithFallback(async (ai, model) => {
      // Build conversation contents
      const conversationContents = [];

      // Include previous history
      if (Array.isArray(history) && history.length > 0) {
        for (const item of history.slice(-8)) {
          const role = item.role === 'model' || item.role === 'assistant' ? 'model' : 'user';
          conversationContents.push({
            role,
            parts: [{ text: item.content || item.text || '' }]
          });
        }
      }

      // Add user's latest prompt with context
      const userMessageText = (subject || topic)
        ? `[Context: ${subject ? 'Subject: ' + subject + ' | ' : ''}${topic ? 'Topic: ' + topic : ''}]\n\n${prompt}`
        : prompt;

      conversationContents.push({
        role: 'user',
        parts: [{ text: userMessageText }]
      });

      const response = await ai.models.generateContent({
        model,
        contents: conversationContents,
        config: {
          systemInstruction: systemContext
        }
      });

      return response.text?.trim();
    });

    return reply || generateFallbackTutorResponse(prompt, context);
  } catch (err) {
    console.warn(`[Gemini Tutor] Live chat failed (${err.message}). Using fallback tutor response.`);
    return generateFallbackTutorResponse(prompt, context);
  }
};

/**
 * Generates topic-specific Multiple-Choice Questions for mock tests
 */
export const generateMCQQuiz = async (subjectName, topicName, count = 10, options = {}) => {
  const { unitName = '', difficulty = 'MEDIUM', questionType = 'MCQ' } = options;

  try {
    console.log(`[Gemini Quiz] Generating ${count} ${difficulty} MCQs for Subject: "${subjectName}", Unit: "${unitName}", Topic: "${topicName}"...`);

    const result = await executeGeminiWithFallback(async (ai, model) => {
      const prompt = `You are an elite academic examination board member.
Create an assessment containing exactly ${count} multiple-choice questions (MCQs) strictly focused on:
- Subject: "${subjectName}"
${unitName ? `- Unit / Module: "${unitName}"\n` : ''}- Specific Topic: "${topicName}"
- Target Difficulty Level: ${difficulty} (EASY, MEDIUM, or HARD)

CRITICAL INSTRUCTIONS:
- Every question must be directly relevant to "${topicName}". Do NOT generate unrelated or generic questions.
- Provide 4 distinct, plausible options for each question.
- Set correctOptionIndex to the zero-based index (0, 1, 2, or 3) of the correct answer.
- Provide a rigorous, pedagogical explanation detailing WHY the correct answer is right and why distractors are incorrect.

Return STRICTLY a JSON object matching this schema with NO markdown wrapping:
{
  "subjectName": "${subjectName}",
  "topicName": "${topicName}",
  "difficulty": "${difficulty}",
  "questions": [
    {
      "questionText": "Precise, clear question on ${topicName}?",
      "options": ["Option A text", "Option B text", "Option C text", "Option D text"],
      "correctOptionIndex": 0,
      "explanation": "Detailed explanation of the concept and solution..."
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model,
        contents: [{ text: prompt }],
        config: {
          responseMimeType: 'application/json'
        }
      });

      const raw = response.text?.trim() || '';
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        // Validate question schema
        const validQuestions = parsed.questions
          .filter(q => q.questionText && Array.isArray(q.options) && q.options.length >= 2)
          .map(q => ({
            questionText: q.questionText,
            options: q.options.slice(0, 4),
            correctOptionIndex: typeof q.correctOptionIndex === 'number' && q.correctOptionIndex >= 0 && q.correctOptionIndex < q.options.length ? q.correctOptionIndex : 0,
            explanation: q.explanation || `Core concept in ${topicName}.`,
            difficulty: difficulty
          }));

        if (validQuestions.length > 0) {
          return validQuestions.slice(0, count);
        }
      }
      throw new Error('Parsed quiz response missing valid questions');
    });

    return result;
  } catch (err) {
    console.warn(`[Gemini Quiz] Generation failed (${err.message}). Using academic question bank.`);
    return generateFallbackQuiz(subjectName, topicName, count, difficulty);
  }
};

// ==========================================
// RESILIENT DEMO & TESTING FALLBACK ENGINES
// ==========================================

function parseTextSyllabusIfValid(fileBuffer = null) {
  let rawText = '';
  if (fileBuffer) {
    if (typeof fileBuffer === 'string') rawText = fileBuffer;
    else if (Buffer.isBuffer(fileBuffer)) rawText = fileBuffer.toString('utf-8');
  }

  const cleanedText = rawText.replace(/<\/?Example>/gi, '').trim();
  if (!cleanedText || cleanedText.length < 20) return null;

  // Verify text contains academic / curriculum markers or list structure
  const hasAcademicMarker = /(syllabus|curriculum|module|unit|chapter|course|topic|study|computing|algorithms|networks|data structure)/i.test(cleanedText);
  const hasDelimiter = cleanedText.includes(':') || (cleanedText.includes('\n') && cleanedText.split('\n').length >= 2);

  if (!hasAcademicMarker && !hasDelimiter) {
    return null;
  }

  let courseTitle = 'Academic Course Curriculum';
  let subjectName = 'Core Curriculum';
  let topicsRaw = [];

  if (cleanedText.includes(':')) {
    const parts = cleanedText.split(':');
    subjectName = parts[0].trim().replace(/\r?\n/g, ' ');
    courseTitle = subjectName;
    const rest = parts.slice(1).join(':').trim();
    topicsRaw = rest.split(/[,;\n]+/).map(t => t.trim()).filter(t => t.length > 2);
  } else {
    topicsRaw = cleanedText.split(/[\r?\n]+/).map(t => t.trim()).filter(t => t.length > 2);
  }

  // Must have at least 2 distinct topics to be a valid syllabus
  if (topicsRaw.length < 2) return null;

  const mappedTopics = topicsRaw.map((tName, i) => {
    return {
      topicName: tName.replace(/^[-*•0-9.]+\s*/, ''),
      subtopics: [
        `Foundations and key concepts of ${tName}`,
        `Practical methods, techniques and applications`,
        `Review, problem sets and exam preparation`
      ],
      estimatedMinutes: 60 + (i % 3) * 15,
      difficulty: i % 2 === 0 ? 'MEDIUM' : 'HARD'
    };
  });

  const mid = Math.ceil(mappedTopics.length / 2);
  const unit1Topics = mappedTopics.slice(0, mid);
  const unit2Topics = mappedTopics.slice(mid);

  return {
    courseTitle: courseTitle || 'Academic Course Curriculum',
    subjects: [
      {
        subjectName: subjectName || 'Core Curriculum',
        units: [
          {
            unitName: 'Unit 1: Foundations & Core Concepts',
            chapter: 'Chapter 1',
            topics: unit1Topics
          },
          ...(unit2Topics.length > 0 ? [
            {
              unitName: 'Unit 2: Applied Analysis & Advanced Topics',
              chapter: 'Chapter 2',
              topics: unit2Topics
            }
          ] : [])
        ],
        topics: mappedTopics
      }
    ]
  };
}

function generateFallbackSyllabus(fileBuffer = null, filename = '') {
  return parseTextSyllabusIfValid(fileBuffer);
}

function generateFallbackTutorResponse(prompt, context = {}) {
  const p = prompt.toLowerCase();
  const sub = context.subject || '';
  const top = context.topic || '';

  if (p.includes('binary search') || p.includes('tree') || top.toLowerCase().includes('binary')) {
    return `### 🌲 Understanding Binary Search & Binary Search Trees (BST)

${sub ? `*Context: ${sub} → ${top || 'Binary Search'}*\n` : ''}
A **Binary Search Tree** is an ordered, hierarchical data structure where every node follows this core invariant:
* **Left Subtree:** All keys are strictly **smaller** than the node's key.
* **Right Subtree:** All keys are strictly **greater** than the node's key.

#### Key Performance Characteristics:
* **Lookup / Insert / Delete (Average):** $\\mathcal{O}(\\log N)$
* **Worst-Case (Degenerate Line):** $\\mathcal{O}(N)$

#### Quick Visual Example:
\`\`\`text
       8
     /   \\
    3     10
   / \\      \\
  1   6      14
\`\`\`

#### Step-by-Step Search Algorithm:
1. Compare target key with the root node.
2. If target matches, return the node (found).
3. If target is smaller, recurse into the left child.
4. If target is larger, recurse into the right child.
5. If reaching null, target does not exist in tree.

> **Check for Understanding:** If we insert the values \`[1, 2, 3, 4, 5]\` in that exact order into an empty BST, what shape does the tree take, and what is the search complexity? (Hint: Think about balanced AVL trees vs linear linked lists!)`;
  }

  if (p.includes('banker') || p.includes('deadlock') || top.toLowerCase().includes('deadlock')) {
    return `### 🔒 Banker's Algorithm & Deadlock Avoidance

${sub ? `*Context: ${sub} → Deadlock Avoidance*\n` : ''}
The **Banker's Algorithm** is a classic resource allocation and deadlock avoidance algorithm developed by Edsger Dijkstra.

#### Core Concept: Safe vs Unsafe States
* **Safe State:** There exists at least one sequence $\\langle P_1, P_2, \\dots, P_n \\rangle$ such that every process can satisfy its maximum resource need using available resources plus resources released by previously finished processes.
* **Unsafe State:** A state where deadlock is *possible* (though not guaranteed).

#### Necessary Vectors and Matrices:
1. **Available[m]:** Available instances of each resource type.
2. **Max[n][m]:** Maximum demand of each process.
3. **Allocation[n][m]:** Currently allocated resources to each process.
4. **Need[n][m] = Max[n][m] - Allocation[n][m]:** Remaining resources needed.

#### Real-World Example:
Imagine 3 processes ($P_0, P_1, P_2$) sharing 10 tape drives:
* Currently allocated: $P_0$ has 5, $P_1$ has 2, $P_2$ has 2. Total allocated = 9.
* Available = $10 - 9 = 1$.
* If $P_1$'s remaining need is 1, the OS can allocate 1 to $P_1$. $P_1$ completes and releases its 2 drives, bringing Available to 3!
* With 3 available, the OS can then satisfy $P_2$ or $P_0$.

> **Quick Question:** Why is the Banker's Algorithm rarely implemented in general-purpose modern operating systems?`;
  }

  return `### 💡 Academic Solution & Conceptual Breakdown

${sub || top ? `*Context: ${sub}${top ? ' · ' + top : ''}*\n` : ''}
Thank you for your question: *"**${prompt}**"*

Here is a structured explanation:
1. **Core Principle:** In academic and systems engineering, this concept establishes predictable behavior, mathematical invariants, and optimal complexity bounds.
2. **Step-by-Step Mechanism:**
   - Define base inputs and state boundary conditions.
   - Execute the transformation or invariant check sequentially.
   - Verify stability and terminating states.
3. **Concrete Example:** When applied in practical software development, adhering to this principle minimizes edge-case defects and improves algorithmic time complexity.

Would you like a code implementation example or a practice question to test this concept?`;
}

function generateFallbackQuiz(subjectName, topicName, count = 10, difficulty = 'MEDIUM') {
  const bank = [
    {
      questionText: `In ${subjectName}, what is the time complexity of searching for an element in a balanced structure for ${topicName}?`,
      options: ['O(log N)', 'O(1)', 'O(N)', 'O(N^2)'],
      correctOptionIndex: 0,
      explanation: 'Binary subdivision of sorted or balanced search spaces eliminates half the remaining elements at each step, yielding logarithmic O(log N) time.'
    },
    {
      questionText: `Which invariant must hold true for ${topicName} in ${subjectName}?`,
      options: [
        'Elements in the left partition are strictly smaller than the pivot/root, and right elements are strictly greater',
        'All elements must be sorted in reverse descending order',
        'The depth of all subtrees must equal zero',
        'Nodes must have exactly three pointers'
      ],
      correctOptionIndex: 0,
      explanation: 'The fundamental ordering invariant requires left subtree keys to be less than the node key and right subtree keys to be greater.'
    },
    {
      questionText: `What is the worst-case time complexity of ${topicName} if the input is already sorted in monotonic order without balancing?`,
      options: ['O(N)', 'O(log N)', 'O(1)', 'O(N log N)'],
      correctOptionIndex: 0,
      explanation: 'Inserting sorted elements into an unbalanced structure degrades it into a linear linked list of height N, resulting in O(N) operations.'
    },
    {
      questionText: `Which algorithmic technique is fundamentally used by ${topicName}?`,
      options: ['Divide and Conquer', 'Greedy Choice Property', 'Randomized Monte Carlo', 'Linear Search'],
      correctOptionIndex: 0,
      explanation: 'Divide and conquer decomposes the problem by testing the midpoint and discarding the unpromising half of the remaining interval.'
    },
    {
      questionText: `When implementing ${topicName}, what condition guarantees the loop termination without infinite recursion?`,
      options: [
        'The search range boundaries (low <= high) converge and invert',
        'The array size is an exact power of two',
        'A random number generator returns zero',
        'The stack pointer overflows'
      ],
      correctOptionIndex: 0,
      explanation: 'Updating low = mid + 1 or high = mid - 1 strictly contracts the search interval, guaranteeing termination when low > high.'
    },
    {
      questionText: `How does ${difficulty} difficulty affect the space complexity considerations for ${topicName}?`,
      options: [
        'Iterative implementation uses O(1) auxiliary space, whereas naive recursive implementation uses O(log N) stack frames',
        'Iterative implementation requires O(N^2) auxiliary memory',
        'Recursive implementation does not use call stack memory',
        'Space complexity is always O(N) regardless of approach'
      ],
      correctOptionIndex: 0,
      explanation: 'Iterative implementations only store boundary pointers (O(1)), while recursive calls consume stack frames proportional to search depth (O(log N)).'
    },
    {
      questionText: `What is a common off-by-one error when computing the midpoint in ${topicName}?`,
      options: [
        'Potential integer overflow with (low + high) / 2 instead of low + (high - low) / 2',
        'Negative array index wrapping',
        'Floating point rounding during bit shifts',
        'Premature garbage collection'
      ],
      correctOptionIndex: 0,
      explanation: 'Adding low + high can overflow 32-bit signed integers for large arrays; low + (high - low) / 2 prevents numerical overflow.'
    },
    {
      questionText: `Which data structure enables optimal logarithmic performance for ${topicName}?`,
      options: ['Sorted contiguous Array or Balanced BST', 'Unsorted Singly Linked List', 'Hash Set with high collisions', 'FIFO Queue without indexing'],
      correctOptionIndex: 0,
      explanation: 'Direct index access in sorted arrays or balanced tree pointers is required to jump to middle elements in O(1) time.'
    }
  ];

  return bank.slice(0, Math.min(count, bank.length));
}
