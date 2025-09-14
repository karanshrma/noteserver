const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRouter = require('./routes/auth');
const noteRouter = require('./routes/note');


const db = "mongodb+srv://karan:Karan123%21@syncnote-cluster.gvnwute.mongodb.net/syncnote?retryWrites=true&w=majority";

const app = express();
app.use(express.json());


app.use(cors());
app.use(authRouter);
app.use(noteRouter);

mongoose.connect(db).then(() => {
    console.log('MongoDB Connected')
}).catch(console.error);


const port = 3000;

app.listen(port, "0.0.0.0", () => {
    console.log("Server is running on port " + port);
})