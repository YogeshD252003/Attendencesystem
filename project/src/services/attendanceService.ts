import { supabase, Student, AttendanceSession, AttendanceRecord } from '../lib/supabase';
import { FaceRecognitionService } from './faceRecognition';

export class AttendanceService {
  private faceService = FaceRecognitionService.getInstance();

  async processAttendance(sessionName: string, classroomImageUrl: string): Promise<AttendanceRecord[]> {
    try {
      // Create attendance session
      const { data: session, error: sessionError } = await supabase
        .from('attendance_sessions')
        .insert({
          session_name: sessionName,
          classroom_image_url: classroomImageUrl
        })
        .select()
        .single();

      if (sessionError) throw sessionError;

      // Get all students and their reference embeddings
      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select(`
          *,
          reference_images (
            id,
            embedding
          )
        `);

      if (studentsError) throw studentsError;

      // Create embedding map for matching
      const studentEmbeddings = new Map<string, number[]>();
      students.forEach(student => {
        if (student.reference_images && student.reference_images.length > 0) {
          // Use first reference image embedding (in real app, might average multiple)
          const embedding = student.reference_images[0].embedding;
          if (embedding && embedding.vector) {
            studentEmbeddings.set(student.id, embedding.vector);
          }
        }
      });

      // Detect faces in classroom image
      const detectedFaces = await this.faceService.detectFaces(classroomImageUrl);

      // Match faces to students
      const matches = this.faceService.matchFaces(detectedFaces, studentEmbeddings);

      // Create attendance records
      const attendanceRecords: AttendanceRecord[] = [];
      
      // Mark matched students as present
      for (const match of matches) {
        const { data: record, error: recordError } = await supabase
          .from('attendance_records')
          .insert({
            session_id: session.id,
            student_id: match.studentId,
            status: 'Present',
            confidence_score: match.confidence
          })
          .select()
          .single();

        if (!recordError) {
          attendanceRecords.push(record);
        }
      }

      return attendanceRecords;
    } catch (error) {
      console.error('Error processing attendance:', error);
      throw error;
    }
  }

  async getAttendanceHistory(): Promise<any[]> {
    const { data, error } = await supabase
      .from('attendance_sessions')
      .select(`
        *,
        attendance_records (
          *,
          students (
            name,
            student_id
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async getStudentAttendance(studentId: string): Promise<AttendanceRecord[]> {
    const { data, error } = await supabase
      .from('attendance_records')
      .select(`
        *,
        attendance_sessions (
          session_name,
          created_at
        )
      `)
      .eq('student_id', studentId)
      .order('detected_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }
}