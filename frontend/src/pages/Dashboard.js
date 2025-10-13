import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { Plus, LogOut, Mic, Calendar, Trash2 } from 'lucide-react';
import axios from 'axios';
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

const LAMBDA_URL = 'https://mock-lambda-url.us-east-1.on.aws';

export default function Dashboard() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${LAMBDA_URL}/audio-cases`);
      setCases(response.data);
    } catch (error) {
      console.error('Error fetching cases:', error);
      toast.error('Failed to load audio cases');
      // Mock data for demo
      setCases([
        {
          id: '1',
          caseName: 'Chest Pain Patient',
          createdAt: '2025-01-15T10:30:00Z',
          status: 'analyzed'
        },
        {
          id: '2',
          caseName: 'Acute Abdominal Pain',
          createdAt: '2025-01-14T14:20:00Z',
          status: 'analyzed'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleDeleteCase = async () => {
    if (!caseToDelete) return;
    
    try {
      await axios.delete(`${LAMBDA_URL}/audio-case/${caseToDelete}`);
      toast.success('Audio case deleted successfully');
      fetchCases();
    } catch (error) {
      console.error('Error deleting case:', error);
      toast.error('Failed to delete audio case');
    } finally {
      setDeleteDialogOpen(false);
      setCaseToDelete(null);
    }
  };

  const openDeleteDialog = (caseId) => {
    setCaseToDelete(caseId);
    setDeleteDialogOpen(true);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-blue-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-3">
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
                  className="text-blue-700 bg-blue-50 hover:bg-blue-100"
                  data-testid="nav-cases-button"
                >
                  Cases
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/notes')}
                  className="text-gray-600 hover:text-blue-700 hover:bg-blue-50"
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
            <h2 className="text-3xl font-bold text-blue-900">Your Audio Cases</h2>
            <p className="text-gray-600 mt-1">Review and analyze your patient presentations</p>
          </div>
          <Button
            onClick={() => navigate('/create-case')}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="create-case-button"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Case
          </Button>
        </div>

        {/* Cases Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-10 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : cases.length === 0 ? (
          <Card className="text-center py-12 border-blue-100">
            <CardContent>
              <Mic className="w-16 h-16 text-blue-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-blue-900 mb-2">No audio cases yet</h3>
              <p className="text-gray-600 mb-6">Create your first audio case to get AI-powered analysis</p>
              <Button
                onClick={() => navigate('/create-case')}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="empty-state-create-button"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Case
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cases.map((audioCase) => (
              <Card
                key={audioCase.id}
                className="hover:shadow-lg transition-shadow border-blue-100 cursor-pointer"
                data-testid={`case-card-${audioCase.id}`}
              >
                <CardHeader>
                  <CardTitle className="text-blue-900 flex items-start justify-between">
                    <span className="flex-1">{audioCase.caseName}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-700 hover:bg-red-50 -mt-2 -mr-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDeleteDialog(audioCase.id);
                      }}
                      data-testid={`delete-case-${audioCase.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardTitle>
                  <CardDescription className="flex items-center text-sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    {formatDate(audioCase.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    className="w-full border-blue-200 text-blue-700 hover:bg-blue-50"
                    onClick={() => navigate(`/case/${audioCase.id}`)}
                    data-testid={`view-case-${audioCase.id}`}
                  >
                    View Analysis
                  </Button>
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
            <AlertDialogTitle>Delete Audio Case</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this audio case? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="cancel-delete-button">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCase}
              className="bg-red-600 hover:bg-red-700"
              data-testid="confirm-delete-button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
