import Document from "../models/Document.js";
import Flashcard from "../models/Flashcards.js";
import Quiz from "../models/Quiz.js";

const calculateStudyStreak = (dates) => {
  if (!dates.length) return 0;

  const uniqueDays = [
    ...new Set(
      dates.filter(Boolean).map((d) => new Date(d).toISOString().split("T")[0]),
    ),
  ].sort((a, b) => (a > b ? -1 : 1));

  if (!uniqueDays.length) return 0;

  let streak = 1;
  for (let i = 0; i < uniqueDays.length - 1; i++) {
    const current = new Date(uniqueDays[i]);
    const next = new Date(uniqueDays[i + 1]);
    const diffDays = Math.round((current - next) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
};

export const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [
      totalDocuments,
      flashcardSets,
      totalQuizzes,
      completedQuizzes,
      quizzes,
      recentDocuments,
      recentQuizzes,
    ] = await Promise.all([
      Document.countDocuments({ userId }),
      Flashcard.find({ userId }),
      Quiz.countDocuments({ userId }),
      Quiz.countDocuments({ userId, completedAt: { $ne: null } }),
      Quiz.find({ userId, completedAt: { $ne: null } }),
      Document.find({ userId })
        .sort({ lastAccessed: -1 })
        .limit(5)
        .select("title fileName lastAccessed status"),
      Quiz.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("documentId", "title")
        .select("title score totalQuestions completedAt"),
    ]);

    const totalFlashcardSets = flashcardSets.length;

    let totalFlashcards = 0;
    let reviewedFlashcards = 0;
    let starredFlashcards = 0;
    let starredSets = 0;

    flashcardSets.forEach((set) => {
      if (set.isStarred) starredSets++;
      totalFlashcards += set.cards.length;
      reviewedFlashcards += set.cards.filter((c) => c.reviewCount > 0).length;
      starredFlashcards += set.cards.filter((c) => c.isStarred).length;
    });

    const averageScore =
      quizzes.length > 0
        ? Math.round(
            quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length,
          )
        : 0;

    const activityDates = [
      ...quizzes.map((q) => q.completedAt),
      ...recentDocuments.map((d) => d.lastAccessed),
    ];
    const studyStreak = calculateStudyStreak(activityDates);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalDocuments,
          totalFlashcardSets,
          totalFlashcards,
          reviewedFlashcards,
          starredFlashcards,
          starredSets,
          totalQuizzes,
          completedQuizzes,
          averageScore,
          studyStreak,
        },
        recentActivity: {
          documents: recentDocuments,
          quizzes: recentQuizzes,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
