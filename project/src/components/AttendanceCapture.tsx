import React, { useState } from 'react';
import { Camera, Users, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { AttendanceService } from '../services/attendanceService';
import { AttendanceRecord } from '../lib/supabase';
import ImageUpload from './ImageUpload';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AttendanceCapture() {
  const [sessionName, setSessionName] = useState('');
  const [classroomImage, setClassroomImage] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<AttendanceRecord[]>([]);
  const [processingStep, setProcessingStep] = useState('');

  const attendanceService = new AttendanceService();

  const handleImageUpload = (file: File) => {
    setClassroomImage(file);
  };

  const processAttendance = async () => {
    if (!sessionName.trim()) {
      toast.error('Please enter a session name');
      return;
    }

    if (!classroomImage) {
      toast.error('Please upload a classroom image');
      return;
    }

    setProcessing(true);
    setResults([]);

    try {
      const imageUrl = URL.createObjectURL(classroomImage);
      
      // Show processing steps
      setProcessingStep('Analyzing classroom image...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStep('Detecting faces...');
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setProcessingStep('Matching faces to students...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStep('Recording attendance...');
      const attendanceRecords = await attendanceService.processAttendance(sessionName, imageUrl);
      
      setResults(attendanceRecords);
      toast.success(`Attendance recorded for ${attendanceRecords.length} students`);
      
      // Reset form
      setSessionName('');
      setClassroomImage(null);
    } catch (error) {
      console.error('Error processing attendance:', error);
      toast.error('Failed to process attendance');
    } finally {
      setProcessing(false);
      setProcessingStep('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Take Attendance</h2>
        <p className="text-gray-600">
          Upload a classroom photo to automatically detect and record student attendance
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Name
            </label>
            <input
              type="text"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              placeholder="e.g., Math Class - January 15, 2025"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Classroom Photo
            </label>
            <ImageUpload
              onImageUpload={handleImageUpload}
              className="w-full"
            />
          </div>

          <button
            onClick={processAttendance}
            disabled={processing || !sessionName.trim() || !classroomImage}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
          >
            <Camera className="h-5 w-5" />
            <span>{processing ? 'Processing...' : 'Process Attendance'}</span>
          </button>

          {processing && (
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <div>
                  <p className="font-medium text-blue-900">Processing Attendance</p>
                  <p className="text-sm text-blue-700">{processingStep}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {results.length > 0 && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Attendance Results
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-900">Present</span>
              </div>
              <p className="text-2xl font-bold text-green-900 mt-1">
                {results.filter(r => r.status === 'Present').length}
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">Session Time</span>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                {format(new Date(), 'PPp')}
              </p>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-purple-600" />
                <span className="font-medium text-purple-900">Avg. Confidence</span>
              </div>
              <p className="text-2xl font-bold text-purple-900 mt-1">
                {Math.round(results.reduce((acc, r) => acc + r.confidence_score, 0) / results.length * 100)}%
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Students Present:</h4>
            {results.map((record) => (
              <div
                key={record.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Student ID: {record.student_id}</span>
                </div>
                <div className="text-sm text-gray-600">
                  Confidence: {Math.round(record.confidence_score * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}