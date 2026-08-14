const express = require('express');
const { getBoard, listBoards } = require('../controllers/boardController');

const router = express.Router();

router.get('/', listBoards);
router.get('/:id', getBoard);

module.exports = router;
