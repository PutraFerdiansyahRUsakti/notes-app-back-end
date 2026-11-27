// import notes from '../notes.js';
// import { nanoid } from 'nanoid';

// export const createNote = (req, res, next) => {
//   const { title = 'untitled', tags, body } = req.body;
//   const id = nanoid(16);
// const createdAt = new Date().toISOString();
// const updatedAt = createdAt;
  
//   const newNote = { title, tags, body, id, createdAt, updatedAt };
//   notes.push(newNote);

//   const isSuccess = notes.filter((note) => note.id === id).length > 0;
//   if (isSuccess) {
//   return res.status(201).json({
//       status: 'success',
//       message: 'Catatan berhasil ditambahkan',
//       data: { noteId: id }
//       });
//   }

//   return res.status(500).json({
//       status: 'fail',
//       message: 'Catatan gagal ditambahkan'
//   });
// };

// export const getNotes = (req, res) => {
//   return res.status(200).json({
//       status: 'success',
//       data: { notes }
//   });
// };

// export const getNotesById = (req, res) => {
//   const { id } = req.params;
//   const note = notes.filter((n) => n.id === id)[0];
//   if (note) {
//     return res.json({
//       status: 'success',
//       data: { note }
//     });
//   }
//   return res.status(404).json({
//     status: 'fail',
//     message: 'Catatan tidak ditemukan'
//   });
// };

// export const editNoteById = (req, res) => {
//   const { id } = req.params;
//   const { title, tags, body } = req.body;
//   const updatedAt = new Date().toISOString();
//   const index = notes.findIndex((n) => n.id === id);
//   if (index !== -1) {
//     notes[index] = { ...notes[index], title, tags,body, updatedAt };
//     return res.json({
//       status: 'success',
//       message: 'Catatan berhasil diperbarui'
//     });
//   }

//   return res.status(404).json({
//     status: 'fail',
//     message: 'Gagal memperbarui catatan. Id tidak ditemukan'
//   });
// };

// export const deleteNoteById = (req, res) => {
//   const { id } = req.params;
//   const index = notes.findIndex((n) => n.id === id);
//   if (index !== -1) {
//     notes.splice(index, 1);
//     return res.json({
//       status: 'success',
//       message: 'Catatan berhasil dihapus'
//     });
//   }
  
//   return res.status(404).json({
//     status: 'fail',
//     message: 'Catatan gagal dihapus. Id tidak ditemukan'
//   });
// };

//new implementation with error handling
// import { nanoid } from 'nanoid';
// import NoteRepositories from '../repositories/note-repositories.js';
// import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
// import response from '../../../utils/response.js';

// export const createNote = async (req, res, next) => {
//   const { title, body, tags } = req.validated;
//   const note = await NoteRepositories.createNote({
//     title,
//     body,
//     tags
//   });
 
//   if (!note) {
//     return next(new InvariantError('Catatan gagal ditambahkan'));
//   }
 
//   return response(res, 201, 'Catatan berhasil ditambahkan', note);
// };

// export const getNotes = async (req, res) => {
//   const notes = await NoteRepositories.getNotes();
//   return response(res, 200, 'Catatan sukses ditampilkan', notes);
// };
 
// export const getAllNotes = (req, res) => {
//   const { title = ''} = req.query;
//   if (title !== '') {
//     const note = notes.filter((note) => note.title === title);
//     return response(res, 200, 'success', { notes: note });
//   }
//   return response(res, 200, 'success', { notes: notes });
// };
 
// export const getNoteById = async (req, res, next) => {
//   const { id } = req.params;
//   const note = await NoteRepositories.getNoteById(id);
 
//   if (!note) {
//     return next(new NotFoundError('Catatan tidak ditemukan'));
//   }
 
//   return response(res, 200, 'Catatan sukses ditampilkan', note);
// };

// export const editNote = async (req, res, next) => {
//   const { id } = req.params;
//   const {
//     title,
//     body,
//     tags
//   } = req.validated;
 
//   const note = await NoteRepositories.editNote({
//     id,
//     title,
//     body,
//     tags
//   });
//   if (!note) {
//     return next(new NotFoundError('Catatan tidak ditemukan'));
//   }
  
//   return response(res, 200, 'Catatan berhasil diperbarui', note);
// };

// export const editNoteById = (req, res, next) => {
//   const { id } = req.params;
//   const { title, tags, body } = req.body;
//   const updatedAt = new Date().toISOString();
 
//   const index = notes.findIndex((n) => n.id === id);
 
//   if (index === -1) {
//     return next(new NotFoundError('Catatan tidak ditemukan'));
//   }
 
//   notes[index] = { ...notes[index], title, tags, body, updatedAt };
//   return response(res, 200, 'Catatan berhasil diperbarui', notes[index]);
// };

// export const deleteNote = async (req, res, next) => {
//   const { id } = req.params;
//   const deletedNote = await NoteRepositories.deleteNote(id);
 
//   if (!deletedNote) {
//     return next(new NotFoundError('Catatan tidak ditemukan'));
//   }
 
//   return response(res, 200, 'Catatan berhasil dihapus', deletedNote);
// };

// export const deleteNoteById = (req, res, next) => {
//   const { id } = req.params;
//   const index = notes.findIndex((n) => n.id === id);
 
//   if (index === -1) {
//     return next(new NotFoundError('Catatan tidak ditemukan'));
//   }
 
//   notes.splice(index, 1);
//   return response(res, 200, 'Catatan berhasil dihapus');
// };

import NoteRepositories from '../repositories/note-repositories.js';
import { InvariantError, NotFoundError } from '../../../exceptions/index.js';
import response from '../../../utils/response.js';
import AuthorizationError from '../../../exceptions/authorization-error.js';
 
const verifyNoteAccess = async (id, owner, { allowCollaborator = false } = {}) => {
  const note = await NoteRepositories.getNoteById(id);
  if (!note) {
    return { error: new NotFoundError('Catatan tidak ditemukan') };
  }
  if (note.owner === owner) {
    return { note };
  }
  if (allowCollaborator) {
    const hasAccess = await NoteRepositories.verifyNoteAccess(id, owner);
    if (hasAccess) {
      return { note };
    }
  }
  return { error: new AuthorizationError('Anda tidak berhak mengakses resource ini') };
};

export const createNote = async (req, res, next) => {
  const { title, body, tags } = req.validated;
  const { id: owner } = req.user;
  const note = await NoteRepositories.createNote({
    title,
    body,
    tags,
    owner
  });
  if (!note) {
    return next(new InvariantError('Catatan gagal ditambahkan'));
  }

  return response(res, 201, 'Catatan berhasil ditambahkan', { noteId: note.id });
};

export const getNotes = async (req, res) => {
  const { id: owner } = req.user;
  const { title = '' } = req.validated || {};
  const notes = await NoteRepositories.getNotes(owner, title);
  return response(res, 200, 'Catatan sukses ditampilkan', { notes });
};

export const getNoteById = async (req, res, next) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const { note, error } = await verifyNoteAccess(id, owner, { allowCollaborator: true });
  if (error) {
    return next(error);
  }
  return response(res, 200, 'Catatan sukses ditampilkan', { note });
};
 
export const editNoteById = async (req, res, next) => {
  const { id } = req.params;
  const {
    title,
    body,
    tags
  } = req.validated;
  const { id: owner } = req.user;
  const { error } = await verifyNoteAccess(id, owner, { allowCollaborator: true });
  if (error) {
    return next(error);
  }

  const note = await NoteRepositories.editNote({
    id,
    title,
    body,
    tags
  });

  if (!note) {
    return next(new NotFoundError('Catatan tidak ditemukan'));
  }

  return response(res, 200, 'Catatan berhasil diperbarui', note);
};

export const deleteNoteById = async (req, res, next) => {
  const { id } = req.params;
  const { id: owner } = req.user;
  const { error } = await verifyNoteAccess(id, owner);
  if (error) {
    return next(error);
  }
  const deletedNote = await NoteRepositories.deleteNote(id);
  if (!deletedNote) {
    return next(new NotFoundError('Catatan tidak ditemukan'));
  }
  return response(res, 200, 'Catatan berhasil dihapus', deletedNote);
};