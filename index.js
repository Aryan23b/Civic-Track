// const express = require('express');
// const cors = require('cors');

// const app = express();
// const PORT = 3000;

// app.use(cors());
// app.use(express.json());

// // --- MOCK DATABASE ---
// const mockIssues = [
//    {
//         id: "1",
//         title: "Large Pothole on Station Road",
//         description: "A deep pothole is causing issues for traffic near the railway station.",
//         photos: ["https://via.placeholder.com/150/FF0000/FFFFFF?text=Pothole1"],
//         category: "ROADS",
//         status: "REPORTED",
//         latitude: 26.9124,
//         longitude: 75.7873,
//         address: "Station Road, Ranpur",
//         reportedBy: { id: "user1", name: "Anonymous", isVerified: false },
//         createdAt: 1723812000000,
//         statusHistory: [{ status: "REPORTED", timestamp: 1723812000000, description: "Issue reported by citizen." }]
//     },
//     {
//         id: "2",
//         title: "Streetlight out at City Park",
//         description: "The main streetlight at the park entrance is not working.",
//         photos: [],
//         category: "LIGHTING",
//         status: "IN_PROGRESS",
//         latitude: 26.9150,
//         longitude: 75.7900,
//         address: "City Park, Ranpur",
//         reportedBy: { id: "user2", name: "Ravi Sharma", isVerified: true },
//         createdAt: 1723725600000,
//         statusHistory: [{ status: "REPORTED", timestamp: 1723725600000, description: "Issue reported." }, { status: "IN_PROGRESS", timestamp: 1723810000000, description: "Work assigned to a technician." }]
//     },
//      {
//         id: "3",
//         title: "Garbage Overflow at Market",
//         description: "The main dustbin in the vegetable market is overflowing.",
//         photos: ["https://via.placeholder.com/150/00FF00/FFFFFF?text=Garbage"],
//         category: "CLEANLINESS",
//         status: "RESOLVED",
//         latitude: 26.9188,
//         longitude: 75.7925,
//         address: "Central Market, Ranpur",
//         reportedBy: { id: "user3", name: "Priya Singh", isVerified: true },
//         createdAt: 1723639200000,
//         statusHistory: [{ status: "REPORTED", timestamp: 1723639200000, description: "Issue reported." }, { status: "RESOLVED", timestamp: 1723725600000, description: "Garbage has been cleared." }]
//     },
//     {
//         id: "4",
//         title: "Leaking water pipe near bus stand",
//         description: "Clean water is being wasted due to a pipe leak.",
//         photos: [],
//         category: "WATER_SUPPLY",
//         status: "REPORTED",
//         latitude: 26.9095,
//         longitude: 75.7850,
//         address: "Near Main Bus Stand, Ranpur",
//         reportedBy: { id: "user1", name: "Anonymous", isVerified: false },
//         createdAt: 1723878000000,
//         statusHistory: [{ status: "REPORTED", timestamp: 1723878000000, description: "Issue reported." }]
//     }
// ];
// // --- END MOCK DATABASE ---

// const mockUsers = [
//     { id: "101", name: "Ravi Sharma", email: "ravi@test.com", password: "password123", role: "USER" },
//     { id: "102", name: "Admin User", email: "admin@test.com", password: "adminpassword", role: "ADMIN" }
// ];

// // --- API ENDPOINTS ---

// app.get('/', (req, res) => {
//     res.send('Welcome to the CivicTrack API!');
// });

// app.get('/issues', (req, res) => {
//     console.log("Request received for /issues");
//     res.json(mockIssues);
// });

// app.post('/issues', (req, res) => {
//     const newIssue = req.body;
//     console.log("New issue reported:", newIssue);
//     res.status(201).json({ message: "Issue reported successfully!", issue: newIssue });
// });

// // --- NEW ENDPOINT TO GET A SINGLE ISSUE ---
// app.get('/issues/:id', (req, res) => {
//     const { id } = req.params; // Get the ID from the URL parameter
//     console.log(`Request received for /issues/${id}`);
    
//     // Find the issue in our mock database
//     const issue = mockIssues.find(i => i.id === id);
    
//     if (issue) {
//         // If the issue is found, send it back
//         res.json(issue);
//     } else {
//         // If no issue is found, send a 404 Not Found error
//         res.status(404).json({ message: 'Issue not found' });
//     }
// });

// // --- START THE SERVER ---
// app.listen(PORT, () => {
//     console.log(`Server is running on http://localhost:${PORT}`);
// });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

const app = express();
const PORT = 3000;

dotenv.config();


app.use(cors());
app.use(express.json());

// --- 1. CONNECT TO MONGODB ---
const MONGO_URI = process.env.MONGO_URI;
console.log(MONGO_URI);

mongoose.connect(MONGO_URI)
    .then(() => console.log('Successfully connected to MongoDB!'))
    .catch(err => console.error('Connection error:', err));


// --- 2. DEFINE THE DATA SCHEMA AND MODEL ---
const statusUpdateSchema = new mongoose.Schema({ /* ...fields... */ });
const userSchema = new mongoose.Schema({ /* ...fields... */ });

const issueSchema = new mongoose.Schema({
    title: String,
    description: String,
    photos: [String],
    category: String,
    status: String,
    latitude: Number,
    longitude: Number,
    address: String,
    reportedBy: userSchema,
    createdAt: Number,
    statusHistory: [statusUpdateSchema]
});

// --- NEW: ADD THIS TRANSFORMATION LOGIC ---
issueSchema.set('toJSON', {
    virtuals: true, // Make sure virtuals are included in JSON output
    transform: (doc, ret) => {
        // 'ret' is the plain object that will be sent as JSON
        delete ret._id;    // Remove the _id field
        delete ret.__v;    // Remove the version key
    }
});
// --- END NEW LOGIC ---

const Issue = mongoose.model('Issue', issueSchema);

// --- 3. API ENDPOINTS ---
// (Your app.get and app.post endpoints remain the same)
app.get('/issues', async (req, res) => {
    try {
        const issues = await Issue.find({});
        res.json(issues);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch issues.', error: err });
    }
});

app.post('/issues', async (req, res) => {
    const issueData = req.body;
    try {
        const issueToSave = new Issue({
            ...issueData,
            photos: [],
            status: "REPORTED",
            reportedBy: { id: "user-placeholder", name: "Verified User", isVerified: true },
            createdAt: Date.now(),
            statusHistory: [{ status: "REPORTED", timestamp: Date.now(), description: "Issue reported by citizen." }]
        });
        const savedIssue = await issueToSave.save();
        res.status(201).json(savedIssue);
    } catch (err) {
        res.status(500).json({ message: 'Failed to report issue.', error: err });
    }
});

app.get('/issues/:id', async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id);
        if (issue) {
            res.json(issue);
        } else {
            res.status(404).json({ message: 'Issue not found' });
        }
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch issue details.', error: err });
    }
});


// --- START THE SERVER ---
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

