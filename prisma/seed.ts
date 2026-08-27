import "dotenv/config";

import {
  PrismaClient,
  Role,
  QuestionType,
  Difficulty,
  AssaultMode,
  AssaultStatus,
} from "../generated/prisma/client";

import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting seed...");

  // =========================
  // CLEAN OLD DATA
  // =========================

  await prisma.assaultResult.deleteMany();
  await prisma.assaultTopic.deleteMany();
  await prisma.assault.deleteMany();
  await prisma.classStudent.deleteMany();
  await prisma.class.deleteMany();
  await prisma.question.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log("🧹 Old data cleared");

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
        prompt: "Choose the correct sentence.",
        type: QuestionType.MCQ,
        difficulty: Difficulty.EASY,

        content: {
          options: [
            "She go to school.",
            "She goes to school.",
            "She going to school.",
            "She gone to school.",
          ],
          correctAnswer: "She goes to school.",
        },

        explanation:
          "The verb 'goes' is correct with the singular subject 'she'.",

        topicId: grammar.id,
      },

      {
        prompt: "Fill in the blank: He ___ playing football.",
        type: QuestionType.FILL_BLANK,
        difficulty: Difficulty.EASY,

        content: {
          answer: "is",
        },

        explanation: "The correct helping verb is 'is'.",

        topicId: grammar.id,
      },

      {
        prompt: "Write a paragraph about your school.",
        type: QuestionType.PARAGRAPH,
        difficulty: Difficulty.MEDIUM,

        content: {
          expectedAnswer:
            "A paragraph describing the student's school.",
        },

        explanation:
          "The answer should be a meaningful paragraph about the school.",

        topicId: grammar.id,
      },

      {
        prompt: "Match the words with their meanings.",
        type: QuestionType.MATCHING,
        difficulty: Difficulty.MEDIUM,

        content: {
          words: ["Happy", "Quick", "Large"],
          meanings: ["Fast", "Big", "Joyful"],
          correctMatches: {
            Happy: "Joyful",
            Quick: "Fast",
            Large: "Big",
          },
        },

        explanation:
          "Match each word with its correct meaning.",

        topicId: vocabulary.id,
      },

      {
        prompt:
          "Select all words that are synonyms of 'happy'.",
        type: QuestionType.MULTI_CORRECT,
        difficulty: Difficulty.HARD,

        content: {
          options: [
            "Joyful",
            "Cheerful",
            "Sad",
            "Delighted",
          ],

          correctAnswers: [
            "Joyful",
            "Cheerful",
            "Delighted",
          ],
        },

        explanation:
          "Joyful, cheerful and delighted are synonyms of happy.",

        topicId: vocabulary.id,
      },

      {
        prompt:
          "Correct the sentence: She don't like coffee.",
        type: QuestionType.MCQ,
        difficulty: Difficulty.MEDIUM,

        content: {
          options: [
            "She don't like coffee.",
            "She doesn't like coffee.",
            "She not like coffee.",
            "She didn't likes coffee.",
          ],

          correctAnswer: "She doesn't like coffee.",
        },

        explanation:
          "Use 'doesn't' with the singular subject 'she'.",

        topicId: sentence.id,
      },
    ],
  });

  console.log("✅ Questions created");

  // =========================
  // STUDENT 1
  // =========================

  const student1 = await prisma.user.create({
    data: {
      email: "student1@grammaria.com",
      passwordHash: "dummy_hash_123",
      name: "Rahul Sharma",
      role: Role.STUDENT,

      studentProfile: {
        create: {
          xp: 0,
          level: 1,
          isFirstLogin: true,
          capitalUnlocked: false,
        },
      },
    },
  });

  // =========================
  // STUDENT 2
  // =========================

  const student2 = await prisma.user.create({
    data: {
      email: "student2@grammaria.com",
      passwordHash: "dummy_hash_456",
      name: "Priya Singh",
      role: Role.STUDENT,

      studentProfile: {
        create: {
          xp: 0,
          level: 1,
          isFirstLogin: true,
          capitalUnlocked: false,
        },
      },
    },
  });

  console.log("✅ Students created");

  // =========================
  // TEACHER
  // =========================

  const teacher = await prisma.user.create({
    data: {
      email: "teacher@grammaria.com",
      passwordHash: "dummy_teacher_hash",
      name: "Grammar Teacher",
      role: Role.TEACHER,
    },
  });

  console.log("✅ Teacher created");

  // =========================
  // CLASS
  // =========================

  const class1 = await prisma.class.create({
    data: {
      name: "English Grammar",
      teacherId: teacher.id,
    },
  });

  console.log("✅ Class created");

  // =========================
  // CLASS MEMBERS
  // =========================

  await prisma.classStudent.createMany({
    data: [
      {
        classId: class1.id,
        userId: student1.id,
      },
      {
        classId: class1.id,
        userId: student2.id,
      },
    ],
  });

  console.log("✅ Students added to class");

  // =========================
  // ASSAULT
  // =========================

  const assault = await prisma.assault.create({
    data: {
      name: "Grammar Battle - Round 1",
      mode: AssaultMode.INDIVIDUAL,
      status: AssaultStatus.DRAFT,
      durationSec: 30,
      classId: class1.id,
      createdById: teacher.id,
    },
  });

  console.log("✅ Assault created");

  // =========================
  // ASSAULT TOPICS
  // =========================

  await prisma.assaultTopic.createMany({
    data: [
      {
        assaultId: assault.id,
        topicId: grammar.id,
        territoryContributionPct: 50,
        questionCount: 2,
      },

      {
        assaultId: assault.id,
        topicId: vocabulary.id,
        territoryContributionPct: 30,
        questionCount: 2,
      },

      {
        assaultId: assault.id,
        topicId: sentence.id,
        territoryContributionPct: 20,
        questionCount: 1,
      },
    ],
  });

  console.log("✅ Assault topics created");

  // =========================
  // FINAL OUTPUT
  // =========================

  console.log("");
  console.log("=================================");
  console.log("🎉 SEED COMPLETED SUCCESSFULLY");
  console.log("=================================");
  console.log("");

  console.log("Students:");
  console.log(`1. ${student1.name} - ${student1.email}`);
  console.log(`2. ${student2.name} - ${student2.email}`);

  console.log("");

  console.log(
    `Teacher: ${teacher.name} - ${teacher.email}`,
  );

  console.log("");

  console.log(`Class: ${class1.name}`);
  console.log(`Assault: ${assault.name}`);

  console.log("");
  console.log("=================================");
}

// =========================
// RUN SEED
// =========================

main()
  .catch((error) => {
    console.error("❌ Seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });