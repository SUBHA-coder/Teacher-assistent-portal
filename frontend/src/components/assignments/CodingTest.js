import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import Layout from '../common/Layout';
import LoadingSpinner from '../common/LoadingSpinner';
import axios from 'axios';

const CodingTest = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [testResults, setTestResults] = useState([]);
  const intervalRef = useRef(null);

  const fetchAssignment = useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/assignments/${assignmentId}`);
      setAssignment(response.data);
      
      // Start the coding test
      const testResponse = await axios.post(`http://localhost:5000/api/submissions/start-coding-test/${assignmentId}`);
      setSubmission(testResponse.data.submission);
      setTimeRemaining(testResponse.data.remainingTime);
      
      // Set up timer
      if (testResponse.data.remainingTime > 0) {
        intervalRef.current = setInterval(() => {
          setTimeRemaining(prev => {
            if (prev <= 1) {
              handleAutoSubmit();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } catch (error) {
      console.error('Error starting coding test:', error);
      alert('Error starting coding test. Please try again.');
      navigate(-1);
    } finally {
      setLoading(false);
    }
  }, [assignmentId, navigate]);

  useEffect(() => {
    fetchAssignment();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchAssignment]);

  const handleAutoSubmit = async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      await axios.post(`http://localhost:5000/api/submissions/submit-coding/${submission._id}`, {
        code,
        language
      });
      
      alert('Time\'s up! Your code has been automatically submitted.');
      navigate(`/assignment/${assignmentId}`);
    } catch (error) {
      console.error('Error auto-submitting:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    
    setSubmitting(true);
    try {
      const response = await axios.post(`http://localhost:5000/api/submissions/submit-coding/${submission._id}`, {
        code,
        language
      });
      
      setTestResults(response.data.testResults || []);
      alert('Code submitted successfully!');
      navigate(`/assignment/${assignmentId}`);
    } catch (error) {
      console.error('Error submitting code:', error);
      alert('Error submitting code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeRemaining < 300) return 'text-red-600'; // Less than 5 minutes
    if (timeRemaining < 900) return 'text-yellow-600'; // Less than 15 minutes
    return 'text-green-600';
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner className="h-64" />
      </Layout>
    );
  }

  if (!assignment || !submission) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Error loading coding test</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Coding Test • {assignment.professor.name}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Time Remaining</p>
                  <p className={`text-2xl font-bold ${getTimeColor()}`}>
                    {formatTime(timeRemaining)}
                  </p>
                </div>
                <button
                  onClick={() => navigate(-1)}
                  className="btn-secondary"
                >
                  Exit Test
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Problem Description */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Problem Description</h3>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
                </div>
              </div>
            </div>

            {/* Test Cases */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Test Cases</h3>
                <div className="space-y-3">
                  {assignment.testCases.filter(tc => !tc.isHidden).map((testCase, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg">
                      <div className="mb-2">
                        <p className="text-sm font-medium text-gray-700">Input:</p>
                        <p className="text-sm text-gray-900 font-mono bg-white p-2 rounded mt-1">
                          {testCase.input}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">Expected Output:</p>
                        <p className="text-sm text-gray-900 font-mono bg-white p-2 rounded mt-1">
                          {testCase.expectedOutput}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Test Results */}
            {testResults.length > 0 && (
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Test Results</h3>
                  <div className="space-y-2">
                    {testResults.map((result, index) => (
                      <div key={index} className={`p-3 rounded-lg ${
                        result.passed ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">
                            Test Case {index + 1}
                          </span>
                          <span className={`text-sm font-medium ${
                            result.passed ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {result.passed ? '✓ Passed' : '✗ Failed'}
                          </span>
                        </div>
                        {!result.passed && (
                          <div className="mt-2">
                            <p className="text-xs text-gray-600">Your output:</p>
                            <p className="text-xs text-gray-900 font-mono bg-white p-2 rounded mt-1">
                              {result.actualOutput}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Code Editor */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">Code Editor</h3>
                  <div className="flex items-center space-x-4">
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="input-field text-sm"
                    >
                      <option value="javascript">JavaScript</option>
                      <option value="python">Python</option>
                      <option value="java">Java</option>
                      <option value="cpp">C++</option>
                    </select>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting || timeRemaining === 0}
                      className="btn-primary"
                    >
                      {submitting ? <LoadingSpinner size="sm" /> : 'Submit Code'}
                    </button>
                  </div>
                </div>
                
                <div className="border border-gray-300 rounded-lg overflow-hidden">
                  <Editor
                    height="500px"
                    language={language}
                    value={code}
                    onChange={setCode}
                    theme="vs-light"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                    }}
                  />
                </div>
                
                <div className="mt-4 text-sm text-gray-500">
                  <p>💡 Tips:</p>
                  <ul className="list-disc list-inside space-y-1 mt-1">
                    <li>Make sure your code handles all test cases</li>
                    <li>Check for edge cases and boundary conditions</li>
                    <li>Test your solution with the provided sample inputs</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CodingTest;
