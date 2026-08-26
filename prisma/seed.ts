import {
  PrismaClient,
  UserRole,
  QuestionType,
  Difficulty,
  AssaultMode,
  AssaultStatus,
} from "../generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seed...");

  // =========================
  // TOPICS
  // =========================

  const grammar = await prisma.topic.create({
    data: {
      name: "Grammar",
      description: "Basic English grammar",
    },
  });

  const vocabulary = await prisma.topic.create({
    data: {
      name: "Vocabulary",
      description: "English vocabulary and word usage",
    },
  });

  const sentence = await prisma.topic.create({
    data: {
      name: "Sentence Correction",
      description: "Correct grammatical errors in sentences",
    },
  });

  // =========================
  // QUESTIONS
  // =========================

  await prisma.question.createMany({
    data: [
      {
        questionText: "Choose the correct sentence.",
        type: QuestionType.MCQ,
        difficulty: Difficulty.EASY,
        options: [
          "She go to school.",
          "She goes to school.",
          "She going to school.",
          "She gone to school.",
        ],
        correctAnswer: "She goes to school.",
        explanation:
          "The verb 'goes' is correct with the singular subject 'she'.",
        topicId: grammar.id,
      },

      {
        questionText: "Fill in the blank: He ___ playing football.",
        type: QuestionType.FILL_BLANK,
        difficulty: Difficulty.EASY,
        options: null,
        correctAnswer: "is",
        explanation:
          "The correct helping verb is 'is'.",
        topicId: grammar.id,
      },

      {
        questionText: "Write a paragraph about your school.",
        type: QuestionType.PARAGRAPH,
        difficulty: Difficulty.MEDIUM,
        options: null,
        correctAnswer:
          "A paragraph describing the student's school.",
        explanation:
          "The answer should be a meaningful paragraph about the school.",
        topicId: grammar.id,
      },

      {
        questionText: "Match the words with their meanings.",
        type: QuestionType.MATCHING,
        difficulty: Difficulty.MEDIUM,
        options: {
          words: [
            "Happy",
            "Quick",
            "Large",
          ],
          meanings: [
            "Fast",
            "Big",
            "Joyful",
          ],
        },
        correctAnswer: {
          Happy: "Joyful",
          Quick: "Fast",
          Large: "Big",
        },
        explanation:
          "Match each word with its correct meaning.",
        topicId: vocabulary.id,
      },

      {
        questionText:
          "Select all words that are synonyms of 'happy'.",
        type: QuestionType.MULTI_CORRECT,
        difficulty: Difficulty.HARD,
        options: [
          "Joyful",
          "Cheerful",
          "Sad",
          "Delighted",
        ],
        correctAnswer: [
          "Joyful",
          "Cheerful",
          "Delighted",
        ],
        explanation:
          "Joyful, cheerful and delighted are synonyms of happy.",
        topicId: vocabulary.id,
      },

      {
        questionText:
          "Correct the sentence: She don't like coffee.",
        type: QuestionType.MCQ,
        difficulty: Difficulty.MEDIUM,
        options: [
          "She don't like coffee.",
          "She doesn't like coffee.",
          "She not like coffee.",
          "She didn't likes coffee.",
        ],
        correctAnswer: "She doesn't like coffee.",
        explanation:
          "Use 'doesn't' with the singular subject 'she'.",
        topicId: sentence.id,
      },
    ],
  });

  // =========================
  // STUDENTS
  // =========================

  const student1 = await prisma.user.create({
    data: {
      email: "student1@grammaria.com",
      passwordHash: "dummy_hash_123",
      role: UserRole.STUDENT,

      studentProfile: {
        create: {
          name: "Rahul Sharma",
          rollNumber: "101",
          firstLogin: true,
          capitalUnlocked: false,
        },
      },
    },
  });

  const student2 = await prisma.user.create({
    data: {
      email: "student2@grammaria.com",
      passwordHash: "dummy_hash_456",
      role: UserRole.STUDENT,

      studentProfile: {
        create: {
          name: "Priya Singh",
          rollNumber: "102",
          firstLogin: true,
          capitalUnlocked: false,
        },
      },
    },
  });

  // =========================
  // TEACHER
  // =========================

  const teacher = await prisma.user.create({
    data: {
      email: "teacher@grammaria.com",
      passwordHash: "dummy_teacher_hash",
      role: UserRole.TEACHER,
    },
  });

  // =========================
  // CLASS
  // =========================

  const class1 = await prisma.class.create({
    data: {
      name: "English Grammar",
      section: "A",
      teacherId: teacher.id,
    },
  });

  // =========================
  // CLASS MEMBERS
  // =========================

  await prisma.classStudent.createMany({
    data: [
      {
        classId: class1.id,
        studentProfileId: (
          await prisma.studentProfile.findUniqueOrThrow({
            where: { userId: student1.id },
          })
        ).id,
      },
      {
        classId: class1.id,
        studentProfileId: (
          await prisma.studentProfile.findUniqueOrThrow({
            where: { userId: student2.id },
          })
        ).id,
      },
    ],
  });

  // =========================
  // ASSAULT
  // =========================

  const assault = await prisma.assault.create({
    data: {
      title: "Grammar Battle - Round 1",
      mode: AssaultMode.INDIVIDUAL,
      status: AssaultStatus.DRAFT,
      duration: 30,
      classId: class1.id,
      createdById: teacher.id,
    },
  });

  // =========================
  // ASSAULT TOPICS
  // =========================

  await prisma.assaultTopic.createMany({
    data: [
      {
        assaultId: assault.id,
        topicId: grammar.id,
        territoryContributionPercentage: 50,
      },
      {
        assaultId: assault.id,
        topicId: vocabulary.id,
        territoryContributionPercentage: 30,
      },
      {
        assaultId: assault.id,
        topicId: sentence.id,
        territoryContributionPercentage: 20,
      },
    ],
  });

  console.log("✅ Seed completed successfully!");
  console.log("Students created:");
  console.log(student1.email);
  console.log(student2.email);
  console.log("Teacher created:", teacher.email);
  console.log("Class created:", class1.name);
  console.log("Assault created:", assault.title);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });