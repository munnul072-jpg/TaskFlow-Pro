const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const path = require("path");

// ✅ LOAD ENV FILE CORRECTLY
require("dotenv").config({
    path: __dirname + "/.env"
});

const app = express();

app.use(cors());
app.use(express.json());

// ✅ SERVE FRONTEND FILES
app.use(
    express.static(
        path.join(__dirname, "../frontend")
    )
);

// ✅ HOME ROUTE
app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "../frontend/index.html"
        )
    );

});

// ✅ DASHBOARD ROUTE
app.get("/dashboard.html", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "../frontend/dashboard.html"
        )
    );

});

// ---------------- DATABASE ----------------

mongoose.connect(process.env.MONGO_URI)

.then(() => {

    console.log(
        "✅ MongoDB connected successfully"
    );

})

.catch((err) => {

    console.log(
        "❌ MongoDB connection error:",
        err
    );

});

// ---------------- MODELS ----------------

const userSchema = new mongoose.Schema({

    name: String,

    email: {
        type: String,
        unique: true
    },

    password: String,

    role: {
        type: String,
        default: "Member"
    }

});

const taskSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    status: {
        type: String,
        default: "Pending"
    },

    priority: {
        type: String,
        default: "Low"
    },

    assignedTo: String,

    dueDate: {
        type: Date,
        default: Date.now
    },

    userId: String

});

const User =
mongoose.model("User", userSchema);

const Task =
mongoose.model("Task", taskSchema);

// ---------------- AUTH MIDDLEWARE ----------------

function auth(req, res, next) {

    const token = req.headers.token;

    if (!token) {

        return res.status(401).json({
            error: "No token provided"
        });

    }

    try {

        const data = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = data;

        next();

    } catch (err) {

        res.status(401).json({
            error: "Invalid token"
        });

    }

}

// ---------------- SIGNUP ----------------

app.post("/api/signup", async (req, res) => {

    try {

        const {
            name,
            email,
            password
        } = req.body;

        const existingUser =
        await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json({
                error: "User already exists"
            });

        }

        const user =
        await User.create({

            name,
            email,
            password

        });

        res.json({

            message:
            "Registered successfully",

            user: {

                id: user._id,

                email: user.email

            }

        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- LOGIN ----------------

app.post("/api/login", async (req, res) => {

    try {

        const user =
        await User.findOne({

            email: req.body.email

        });

        if (!user) {

            return res.status(401).json({
                error: "User not found"
            });

        }

        if (
            user.password !==
            req.body.password
        ) {

            return res.status(401).json({
                error: "Wrong password"
            });

        }

        const token = jwt.sign(

            {

                id: user._id,

                role: user.role,

                email: user.email

            },

            process.env.JWT_SECRET

        );

        res.json({

            token,

            user: {

                id: user._id,

                email: user.email,

                role: user.role

            }

        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- CREATE TASK ----------------

app.post("/api/task", auth, async (req, res) => {

    try {

        const task =
        await Task.create({

            title: req.body.title,

            priority: req.body.priority,

            assignedTo: req.user.id,

            userId: req.user.id,

            dueDate: new Date(

                Date.now() +
                7 * 24 * 60 * 60 * 1000

            )

        });

        res.json(task);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- GET TASKS ----------------

app.get("/api/task", auth, async (req, res) => {

    try {

        const tasks =
        await Task.find({

            userId: req.user.id

        });

        res.json(tasks);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- UPDATE TASK ----------------

app.put("/api/task/:id", auth, async (req, res) => {

    try {

        const task =
        await Task.findOne({

            _id: req.params.id,

            userId: req.user.id

        });

        if (!task) {

            return res.status(404).json({
                error: "Task not found"
            });

        }

        const updated =
        await Task.findByIdAndUpdate(

            req.params.id,

            req.body,

            { new: true }

        );

        res.json(updated);

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- DELETE TASK ----------------

app.delete("/api/task/:id", auth, async (req, res) => {

    try {

        await Task.findOneAndDelete({

            _id: req.params.id,

            userId: req.user.id

        });

        res.json({
            message: "Task deleted"
        });

    } catch (err) {

        res.status(500).json({
            error: err.message
        });

    }

});

// ---------------- SERVER ----------------

const PORT =
process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `🚀 Server running on http://localhost:${PORT}`
    );

    console.log(
        `📝 Open http://localhost:${PORT}`
    );

});