const express = require('express');
const noteRouter = express.Router();
const auth = require('../middlewares/auth');
const Note = require('../models/note');

noteRouter.post('/note/add', auth, async (req, res) => {
    try {
        console.log('Add Note', req.body);
        const {title, content} = req.body;

        if (!title || !content) {
            return res.status(400).json({error: 'Please enter title'});
        }
        const userId = req.user; // string with user id
        if (!userId) return res.status(401).json({error: 'Unauthorized'});
        let note = new Note({
            title: title,
            content: content,
            userId: userId,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
        note = await note.save();
        console.log('Note', note);
        res.status(201).json(note);

    } catch (e) {
        console.log('Note Adding Error', e);
        return res.status(500).json({error: e.message});

    }
});


noteRouter.get('/note/get', auth, async (req, res) => {
    try {
        const userId = req.user;
        if (!userId) return res.status(401).json({error: 'Unauthorized'});
        let notes = await Note.find({userId: userId}).sort({createdAt: -1});
        res.json(notes);
    } catch (e) {
        console.log(e.message)
        res.status(500).json({error: e.message});
    }
});

noteRouter.patch('/note/update', auth, async (req, res) => {
    try {
        const {id, title, content} = req.body;
        if (!id) return res.status(400).json({error: 'Note ID is required'});

        if (!title && !content) {
            return res.status(400).json({error: 'Please enter title or content'});
        }

        const updatedData = {
            ...(title && {title}),
            ...(content && {content}),
            updatedAt: new Date()
        }


        const updatedNote = await Note.findByIdAndUpdate(
            id,
            {$set: updatedData},
            {new: true}
        );

        if (!updatedNote) {
            return res.status(404).json({error: 'Note not found'});
        }

        res.json(updatedNote);

    } catch (e) {
        console.log(e.message);
        res.status(500).json({error: e.message});
    }
});

noteRouter.delete('/note/delete', auth, async (req, res) => {
    try {
        const {id} = req.body;
        const userId = req.user;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });
        if (!id) return res.status(400).json({ error: 'Note ID is required' });

        const deletedNote = await Note.findOneAndDelete({_id:id , userId:userId});
        if (!deletedNote) {
            return res.status(404).json({ error: 'Note not found or access denied' });
        }
        res.json({
            message: 'Note Deleted',
            deletedNote:deletedNote
        });

    } catch (e) {
        console.log(e.message);


    }
})


module.exports = noteRouter;