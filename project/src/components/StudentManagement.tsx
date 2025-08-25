import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, User, Upload } from 'lucide-react';
import { supabase, Student } from '../lib/supabase';
import { FaceRecognitionService } from '../services/faceRecognition';
import ImageUpload from './ImageUpload';
import toast from 'react-hot-toast';

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newStudent, setNewStudent] = useState({
    name: '',
    student_id: '',
    email: '',
  });
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [uploadingReference, setUploadingReference] = useState(false);

  const faceService = FaceRecognitionService.getInstance();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const { data, error } = await supabase
        .from('students')
        .select(`
          *,
          reference_images (
            id,
            image_url,
            created_at
          )
        `)
        .order('name');

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { data, error } = await supabase
        .from('students')
        .insert(newStudent)
        .select()
        .single();

      if (error) throw error;

      setStudents(prev => [...prev, data]);
      setNewStudent({ name: '', student_id: '', email: '' });
      setShowAddForm(false);
      toast.success('Student added successfully');
    } catch (error) {
      console.error('Error adding student:', error);
      toast.error('Failed to add student');
    }
  };

  const handleReferenceImageUpload = async (file: File, student: Student) => {
    setUploadingReference(true);
    
    try {
      // In a real app, you'd upload to Supabase Storage or similar
      const imageUrl = URL.createObjectURL(file);
      
      // Generate face embedding
      const embedding = await faceService.generateEmbedding(imageUrl);
      
      // Save reference image
      const { error } = await supabase
        .from('reference_images')
        .insert({
          student_id: student.id,
          image_url: imageUrl,
          embedding: embedding
        });

      if (error) throw error;

      toast.success('Reference image added successfully');
      fetchStudents();
    } catch (error) {
      console.error('Error uploading reference image:', error);
      toast.error('Failed to process reference image');
    } finally {
      setUploadingReference(false);
      setSelectedStudent(null);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return;

    try {
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', studentId);

      if (error) throw error;

      setStudents(prev => prev.filter(s => s.id !== studentId));
      toast.success('Student deleted successfully');
    } catch (error) {
      console.error('Error deleting student:', error);
      toast.error('Failed to delete student');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>
        <button
          onClick={() => setShowAddForm(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Add Student</span>
        </button>
      </div>

      {/* Add Student Form */}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-lg border">
          <h3 className="text-lg font-semibold mb-4">Add New Student</h3>
          <form onSubmit={handleAddStudent} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Student ID *
                </label>
                <input
                  type="text"
                  required
                  value={newStudent.student_id}
                  onChange={(e) => setNewStudent(prev => ({ ...prev, student_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent(prev => ({ ...prev, email: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Student
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Students Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {students.map((student) => (
          <div key={student.id} className="bg-white rounded-xl shadow-lg border overflow-hidden">
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-blue-100 p-3 rounded-full">
                  <User className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{student.name}</h3>
                  <p className="text-sm text-gray-600">{student.student_id}</p>
                </div>
              </div>

              {student.email && (
                <p className="text-sm text-gray-600 mb-4">{student.email}</p>
              )}

              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">
                  Reference Images ({(student as any).reference_images?.length || 0})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(student as any).reference_images?.slice(0, 3).map((img: any) => (
                    <img
                      key={img.id}
                      src={img.image_url}
                      alt="Reference"
                      className="w-full h-16 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => setSelectedStudent(student)}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-sm flex items-center justify-center space-x-1 transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  <span>Add Photo</span>
                </button>
                <button
                  onClick={() => handleDeleteStudent(student.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Reference Image Upload Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              Add Reference Image for {selectedStudent.name}
            </h3>
            <ImageUpload
              onImageUpload={(file) => handleReferenceImageUpload(file, selectedStudent)}
              className="mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setSelectedStudent(null)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
            {uploadingReference && (
              <div className="mt-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-sm text-gray-600 mt-2">Processing face recognition...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}