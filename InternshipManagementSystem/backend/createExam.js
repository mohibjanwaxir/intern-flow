
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Exam = require("./models/Exam");

async function createExam() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    const adminEmail = "mohibjan6666@gmail.com";

    const admin = await User.findOne({
      email: adminEmail,
      role: "admin"
    });

    if (!admin) {
      throw new Error("Admin account not found.");
    }

    const interns = await User.find({ role: "intern" });

    if (interns.length === 0) {
      throw new Error("No interns found.");
    }

    const questions = [
      {
        question: "Which keyword declares a variable that can be reassigned?",
        options: ["const", "let", "static", "fixed"],
        correctAnswer: "let",
        marks: 4
      },
      {
        question: "Which method prints output in the browser console?",
        options: ["console.log()", "print()", "echo()", "write()"],
        correctAnswer: "console.log()",
        marks: 3
      },
      {
        question: "Which data type represents true or false?",
        options: ["String", "Number", "Boolean", "Array"],
        correctAnswer: "Boolean",
        marks: 3
      }
    ];

    for (const intern of interns) {
      const existingExam = await Exam.findOne({
        title: "JavaScript Fundamentals",
        assignedTo: intern._id
      });

      if (existingExam) {
        console.log(`Exam already exists for ${intern.email}`);
        continue;
      }

      const exam = await Exam.create({
        title: "JavaScript Fundamentals",
        description: "Basic JavaScript knowledge test.",
        assignedTo: intern._id,
        createdBy: admin._id,
        duration: 20,
        totalMarks: 10,
        passingMarks: 5,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: "active",
        questions
      });

      console.log("Exam created successfully!");
      console.log("Intern:", intern.email);
      console.log("Exam ID:", exam._id);
    }

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

createExam();
