import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../context/NotesContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';
import { toast } from 'sonner';
import { Plus, LogOut, Mic, StickyNote, Trash2, Edit, Calendar } from 'lucide-react';

export default function Notes() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const { user, logout } = useAuth();
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const navigate = useNavigate();

  const handleSaveNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) {
      toast.error('Please fill in both title and content');
      return;
    }

    if (editingNote) {
      updateNote(editingNote.id, {
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });
      toast.success('Note updated successfully');
    } else {
      addNote({
        title: noteTitle.trim(),
        content: noteContent.trim(),
      });
      toast.success('Note created successfully');
    }

    resetForm();
  };

  const resetForm = () => {
    setNoteTitle('');
    setNoteContent('');
    setEditingNote(null);
    setDialogOpen(false);
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content);
    setDialogOpen(true);
  };

  const handleDeleteNote = () => {
    if (noteToDelete) {
      deleteNote(noteToDelete);
      toast.success('Note deleted successfully');
      setDeleteDialogOpen(false);
      setNoteToDelete(null);
    }
  };

  const openDeleteDialog = (noteId) => {
    setNoteToDelete(noteId);
    setDeleteDialogOpen(true);
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-blue-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
                <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md relative">
                  <Mic className="w-6 h-6 text-white" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                </div>
                <h1 className="text-2xl font-bold text-blue-900">MedEcho AI</h1>
              </div>
              <nav className="flex space-x-1">
                <Button
                  variant="ghost"
                  onClick={() => navigate('/dashboard')}
                  className="text-gray-600 hover:text-blue-700 hover:bg-blue-50"
                  data-testid="nav-cases-button"
                >
                  Cases
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/notes')}
                  className="text-blue-700 bg-blue-50 hover:bg-blue-100"
                  data-testid="nav-notes-button"
                >
                  Notes
                </Button>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600" data-testid="user-name">Welcome, {user?.name}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-blue-200 text-blue-700 hover:bg-blue-50"
                data-testid="logout-button"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-blue-900">My Notes</h2>
            <p className="text-gray-600 mt-1">Keep track of important learnings and feedback</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => resetForm()}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="create-note-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Note
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-blue-900">
                  {editingNote ? 'Edit Note' : 'Create New Note'}
                </DialogTitle>
                <DialogDescription>
                  {editingNote ? 'Update your note content' : 'Add a new note to your collection'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="noteTitle" className="text-blue-900">
                    Note Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="noteTitle"
                    placeholder="Enter note title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="border-blue-200 focus:border-blue-400"
                    data-testid="note-title-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="noteContent" className="text-blue-900">
                    Note Content <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="noteContent"
                    placeholder="Write your notes here..."
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    className="border-blue-200 focus:border-blue-400 min-h-[300px] font-mono"
                    data-testid="note-content-input"
                  />
                </div>
                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={resetForm}
                    className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                    data-testid="cancel-note-button"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSaveNote}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    data-testid="save-note-button"
                  >
                    {editingNote ? 'Update Note' : 'Save Note'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Notes Grid */}
        {notes.length === 0 ? (
          <Card className="text-center py-12 border-blue-100">
            <CardContent>
              <StickyNote className="w-16 h-16 text-blue-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-blue-900 mb-2">No notes yet</h3>
              <p className="text-gray-600 mb-6">Create your first note to capture important learnings</p>
              <Button
                onClick={() => setDialogOpen(true)}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="empty-state-create-note"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Note
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note) => (
              <Card
                key={note.id}
                className="hover:shadow-lg transition-shadow border-blue-100"
                data-testid={`note-card-${note.id}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-blue-900 text-lg mb-1">{note.title}</CardTitle>
                      <CardDescription className="flex items-center text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatDate(note.updatedAt)}
                      </CardDescription>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 w-8"
                        onClick={() => handleEditNote(note)}
                        data-testid={`edit-note-${note.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                        onClick={() => openDeleteDialog(note.id)}
                        data-testid={`delete-note-${note.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 text-sm line-clamp-4 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Note</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this note? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-note">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteNote}
              className="bg-red-600 hover:bg-red-700"
              data-testid="confirm-delete-note"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
