import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../common/Layout';
import LoadingSpinner from '../common/LoadingSpinner';
import axios from 'axios';

const AssignmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchAssignment = useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:5000/api/assignments/${id}`);
      setAssignment(response.data);
      
      // Try to fetch existing submission
      try {
        const submissionResponse = await axios.get(`http://localhost:5000/api/students/assignments/${id}/submission`);
        setSubmission(submissionResponse.data);
      } catch (error) {
        // No submission exists yet
        setSubmission(null);
      }
    } catch (error) {
      console.error('Error fetching assignment:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAssignment();
  }, [fetchAssignment]);

  const handleStartCodingTest = () => {
    navigate(`/coding-test/${id}`);
  };

  const handleSubmitNormal = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const formData = new FormData();
    formData.append('textAnswer', e.target.textAnswer.value);
    
    // Add file uploads if any
    const files = e.target.files.files;
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      await axios.post(`http://localhost:5000/api/submissions/submit-normal/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Refresh the page to show updated submission
      window.location.reload();
    } catch (error) {
      console.error('Error submitting assignment:', error);
      alert('Error submitting assignment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner className="h-64" />
      </Layout>
    );
  }

  if (!assignment) {
    return (
      <Layout>
        <div className="text-center py-8">
          <p className="text-gray-500">Assignment not found</p>
        </div>
      </Layout>
    );
  }

  const isOverdue = new Date(assignment.dueDate) < new Date();
  const canSubmit = !isOverdue && (!submission || !submission.isSubmitted);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Assignment Header */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{assignment.title}</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Professor: {assignment.professor.name} • {assignment.professor.department}
                </p>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                  <span>Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                  <span>Marks: {assignment.maxMarks}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    assignment.type === 'coding' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {assignment.type === 'coding' ? '💻 Coding Assignment' : '📝 Normal Assignment'}
                  </span>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => navigate(-1)}
                  className="btn-secondary"
                >
                  Back
                </button>
                {assignment.type === 'coding' && canSubmit && (
                  <button
                    onClick={handleStartCodingTest}
                    className="btn-primary"
                  >
                    Start Coding Test
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Assignment Description */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Description</h3>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
            </div>
          </div>
        </div>

        {/* Coding Assignment Details */}
        {assignment.type === 'coding' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Coding Test Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Time Limit</p>
                  <p className="text-lg text-gray-900">
                    {assignment.timeLimit ? `${assignment.timeLimit} minutes` : 'No time limit'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Test Cases</p>
                  <p className="text-lg text-gray-900">{assignment.testCases.length}</p>
                </div>
              </div>
              
              {assignment.testCases.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-md font-medium text-gray-900 mb-2">Sample Test Cases</h4>
                  <div className="space-y-2">
                    {assignment.testCases.filter(tc => !tc.isHidden).map((testCase, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-500">Input</p>
                            <p className="text-sm text-gray-900 font-mono bg-white p-2 rounded">
                              {testCase.input}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-500">Expected Output</p>
                            <p className="text-sm text-gray-900 font-mono bg-white p-2 rounded">
                              {testCase.expectedOutput}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Normal Assignment Submission Form */}
        {assignment.type === 'normal' && canSubmit && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Submit Your Assignment</h3>
              <form onSubmit={handleSubmitNormal}>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="textAnswer" className="block text-sm font-medium text-gray-700 mb-2">
                      Your Answer
                    </label>
                    <textarea
                      id="textAnswer"
                      name="textAnswer"
                      rows={6}
                      className="input-field"
                      placeholder="Write your answer here..."
                      defaultValue={submission?.textAnswer || ''}
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="files" className="block text-sm font-medium text-gray-700 mb-2">
                      Upload Files
                    </label>
                    <input
                      type="file"
                      id="files"
                      name="files"
                      multiple
                      className="input-field"
                      accept={assignment.allowedFileTypes?.join(',')}
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      Allowed file types: {assignment.allowedFileTypes?.join(', ') || 'Any'}
                    </p>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? <LoadingSpinner size="sm" /> : 'Submit Assignment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Existing Submission */}
        {submission && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Your Submission</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    submission.isSubmitted 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {submission.isSubmitted ? 'Submitted' : 'Draft'}
                  </span>
                  <span className="text-sm text-gray-500">
                    Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                
                {submission.textAnswer && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Your Answer:</p>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{submission.textAnswer}</p>
                    </div>
                  </div>
                )}
                
                {submission.fileUploads && submission.fileUploads.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Uploaded Files:</p>
                    <div className="space-y-2">
                      {submission.fileUploads.map((file, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                          <span className="text-sm text-gray-900">{file.originalName}</span>
                          <span className="text-xs text-gray-500">({file.size} bytes)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {submission.score !== null && (
                  <div className="border-t pt-4">
                    <div className="flex items-center space-x-4">
                      <span className="text-sm font-medium text-gray-700">Score:</span>
                      <span className="text-lg font-bold text-green-600">{submission.score}%</span>
                    </div>
                    {submission.feedback && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700 mb-1">Feedback:</p>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                          {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Overdue Message */}
        {isOverdue && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-red-400">⚠️</span>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Assignment Overdue
                </h3>
                <p className="mt-1 text-sm text-red-700">
                  This assignment was due on {new Date(assignment.dueDate).toLocaleDateString()}. 
                  You can no longer submit new solutions.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AssignmentDetail;
