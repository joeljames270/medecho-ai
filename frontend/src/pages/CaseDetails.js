import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { toast } from 'sonner';
import { ArrowLeft, CheckCircle, XCircle, AlertCircle, Mic, Calendar, MessageCircle, StickyNote } from 'lucide-react';
import axios from 'axios';
import { useNotes } from '../context/NotesContext';
import ChatDrawer from '../components/ChatDrawer';

const LAMBDA_URL = 'https://mock-lambda-url.us-east-1.on.aws';

export default function CaseDetails() {
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const { caseId } = useParams();
  const navigate = useNavigate();
  const { addNote } = useNotes();

  useEffect(() => {
    fetchCaseDetails();
  }, [caseId]);

  const fetchCaseDetails = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${LAMBDA_URL}/audio-case/${caseId}`);
      setCaseData(response.data);
    } catch (error) {
      console.error('Error fetching case details:', error);
      toast.error('Failed to load case details');
      // Mock data for demo
      setCaseData({
        id: caseId,
        caseName: 'Chest Pain Patient - 45yo Male',
        createdAt: '2025-01-15T10:30:00Z',
        status: 'analyzed',
        analysis: {
          questionsAsked: [
            'Chief complaint and onset',
            'Pain characteristics (quality, location, radiation)',
            'Associated symptoms (shortness of breath, nausea)',
            'Past medical history',
            'Current medications',
            'Social history (smoking, alcohol)',
          ],
          questionsMissed: [
            'Family history of cardiac disease',
            'Recent travel history',
            'Exercise tolerance before symptoms',
            'Review of systems for other organ involvement',
          ],
          gaps: [
            'Incomplete cardiac risk factor assessment',
            'Missing details about pain progression over time',
            'Limited information on relieving/aggravating factors',
            'No mention of previous similar episodes',
          ],
          feedback: [
            'Good opening and establishing rapport with patient',
            'Clear documentation of present illness',
            'Need to be more systematic with family history',
            'Consider using OPQRST mnemonic for pain assessment',
            'Should inquire about cardiac risk factors more thoroughly',
            'Overall presentation was clear but could be more comprehensive',
          ],
          overallScore: 7.5,
          strengths: [
            'Clear communication style',
            'Good chronological organization',
            'Appropriate physical examination',
          ],
          improvements: [
            'More thorough history taking',
            'Better use of clinical mnemonics',
            'Complete family and social history',
          ],
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAddToNotes = (content, title) => {
    addNote({
      title: title || `Note from ${caseData.caseName}`,
      content: content,
      caseId: caseData.id,
    });
    toast.success('Added to notes successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded w-1/3"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Case Not Found</h3>
            <p className="text-gray-600 mb-6">The audio case you're looking for doesn't exist.</p>
            <Button onClick={() => navigate('/dashboard')} className="bg-blue-600 hover:bg-blue-700">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { analysis } = caseData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-blue-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/dashboard')}
              className="text-blue-700 hover:bg-blue-50"
              data-testid="back-to-dashboard-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md relative">
                <Mic className="w-6 h-6 text-white" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-blue-900">{caseData.caseName}</h1>
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <Calendar className="w-4 h-4 mr-1" />
                  {formatDate(caseData.createdAt)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" data-testid="case-details-container">
        {/* Overall Score Card */}
        <Card className="mb-6 border-blue-100 shadow-lg">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-blue-900 mb-1">Overall Performance</h2>
                <p className="text-sm text-gray-600">AI-Generated Analysis Score</p>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600" data-testid="overall-score">
                  {analysis?.overallScore || 'N/A'}
                  <span className="text-2xl text-gray-500">/10</span>
                </div>
                <Badge className="mt-2 bg-blue-100 text-blue-700 hover:bg-blue-100">
                  {analysis?.overallScore >= 8 ? 'Excellent' : analysis?.overallScore >= 6 ? 'Good' : 'Needs Improvement'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Questions Asked */}
          <Card className="border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-900">
                <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                Questions Asked
              </CardTitle>
              <CardDescription>What you covered in your presentation</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2" data-testid="questions-asked-list">
                {analysis?.questionsAsked?.map((question, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{question}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Questions Missed */}
          <Card className="border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-blue-900">
                <XCircle className="w-5 h-5 mr-2 text-red-500" />
                Questions Missed
              </CardTitle>
              <CardDescription>Areas that were not addressed</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2" data-testid="questions-missed-list">
                {analysis?.questionsMissed?.map((question, index) => (
                  <li key={index} className="flex items-start">
                    <XCircle className="w-4 h-4 mr-2 text-red-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{question}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Gaps Identified */}
        <Card className="mb-6 border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-900">
              <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
              Gaps Identified
            </CardTitle>
            <CardDescription>Areas where information was incomplete</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2" data-testid="gaps-list">
              {analysis?.gaps?.map((gap, index) => (
                <li key={index} className="flex items-start">
                  <AlertCircle className="w-4 h-4 mr-2 text-orange-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{gap}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <Card className="border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900">Strengths</CardTitle>
              <CardDescription>What you did well</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2" data-testid="strengths-list">
                {analysis?.strengths?.map((strength, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-gray-700">{strength}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Areas for Improvement */}
          <Card className="border-blue-100 shadow-lg">
            <CardHeader>
              <CardTitle className="text-blue-900">Areas for Improvement</CardTitle>
              <CardDescription>Focus points for next time</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2" data-testid="improvements-list">
                {analysis?.improvements?.map((improvement, index) => (
                  <li key={index} className="flex items-start">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                    <span className="text-gray-700">{improvement}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Feedback */}
        <Card className="border-blue-100 shadow-lg">
          <CardHeader>
            <CardTitle className="text-blue-900">Detailed Feedback</CardTitle>
            <CardDescription>Comprehensive analysis and recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3" data-testid="feedback-list">
              {analysis?.feedback?.map((item, index) => (
                <li key={index} className="flex items-start justify-between group">
                  <span className="text-gray-700 pl-4 border-l-2 border-blue-300 flex-1">
                    {item}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-4 opacity-0 group-hover:opacity-100 transition-opacity text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    onClick={() => handleAddToNotes(item, `Feedback: ${caseData.caseName}`)}
                    data-testid={`add-feedback-to-notes-${index}`}
                  >
                    <StickyNote className="w-4 h-4 mr-1" />
                    Add to Notes
                  </Button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>

      {/* Floating Chat Button */}
      <div className="fixed bottom-6 right-20 z-[60]">
        <Button
          onClick={() => setChatOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 shadow-lg rounded-full w-14 h-14 p-0"
          data-testid="chat-button"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>

      {/* Chat Drawer */}
      <ChatDrawer open={chatOpen} onOpenChange={setChatOpen} caseData={caseData} />
    </div>
  );
}
