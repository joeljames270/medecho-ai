import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Mic } from 'lucide-react';
import axios from 'axios';

const LAMBDA_URL = 'https://mock-lambda-url.us-east-1.on.aws';

export default function CreateCase() {
  const [caseName, setCaseName] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/webm'];
      if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg|webm)$/i)) {
        toast.error('Please select a valid audio file (MP3, WAV, OGG, or WEBM)');
        return;
      }
      setAudioFile(file);
      toast.success('Audio file selected');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!caseName.trim()) {
      toast.error('Please enter a case name');
      return;
    }
    
    if (!audioFile) {
      toast.error('Please select an audio file');
      return;
    }

    setLoading(true);
    setUploadProgress(10);

    try {
      // Step 1: Get presigned URL
      setUploadProgress(20);
      const response = await axios.post(`${LAMBDA_URL}/audio-cases`, {
        caseName: caseName.trim(),
      });

      const { presignedUrl, caseId } = response.data;
      
      // Step 2: Upload audio to S3
      setUploadProgress(40);
      await axios.put(presignedUrl, audioFile, {
        headers: {
          'Content-Type': audioFile.type,
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            40 + (progressEvent.loaded * 50) / progressEvent.total
          );
          setUploadProgress(percentCompleted);
        },
      });

      setUploadProgress(100);
      toast.success('Audio case created successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 500);
    } catch (error) {
      console.error('Error creating case:', error);
      toast.error('Failed to create audio case. Please try again.');
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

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
              data-testid="back-button"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl shadow-md relative">
                <Mic className="w-6 h-6 text-white" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
              </div>
              <h1 className="text-2xl font-bold text-blue-900">Create New Audio Case</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="border-blue-100 shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl text-blue-900">Audio Case Details</CardTitle>
            <CardDescription className="text-base">
              Upload your oral patient presentation for AI analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Case Name */}
              <div className="space-y-2">
                <Label htmlFor="caseName" className="text-blue-900 text-base">
                  Case Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="caseName"
                  type="text"
                  placeholder="e.g., Chest Pain Patient - 45yo Male"
                  value={caseName}
                  onChange={(e) => setCaseName(e.target.value)}
                  className="border-blue-200 focus:border-blue-400"
                  disabled={loading}
                  data-testid="case-name-input"
                />
              </div>

              {/* Audio File Upload */}
              <div className="space-y-2">
                <Label htmlFor="audioFile" className="text-blue-900 text-base">
                  Audio Recording <span className="text-red-500">*</span>
                </Label>
                <div className="border-2 border-dashed border-blue-200 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                  <input
                    id="audioFile"
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={loading}
                    data-testid="audio-file-input"
                  />
                  <label htmlFor="audioFile" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                    {audioFile ? (
                      <div>
                        <p className="text-blue-900 font-semibold mb-1">{audioFile.name}</p>
                        <p className="text-sm text-gray-500">
                          {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                        <p className="text-xs text-blue-600 mt-2">Click to change file</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-blue-900 font-semibold mb-1">Click to upload audio file</p>
                        <p className="text-sm text-gray-500">MP3, WAV, OGG, or WEBM (Max 50MB)</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Upload Progress */}
              {loading && uploadProgress > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-blue-900">Uploading...</span>
                    <span className="text-blue-700 font-semibold">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-blue-100 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard')}
                  className="flex-1 border-blue-200 text-blue-700 hover:bg-blue-50"
                  disabled={loading}
                  data-testid="cancel-button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                  disabled={loading}
                  data-testid="submit-case-button"
                >
                  {loading ? 'Creating Case...' : 'Create Case'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
