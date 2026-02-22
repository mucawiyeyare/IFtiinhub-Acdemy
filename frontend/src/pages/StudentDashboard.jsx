import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const response = await axios.get('/enrollments/student');
      setEnrollments(response.data);
    } catch (error) {
      setError('Failed to fetch enrollments');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Something went wrong</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={fetchEnrollments}
            className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header - visible to admin only - retained for compatibility */}
      {user?.role === 'admin' && (
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Learning Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {user?.name}!</p>
              </div>
              <Link
                to="/courses"
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition duration-200 text-sm font-medium text-center"
              >
                Browse More Courses
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section for Students */}
        {user?.role !== 'admin' && (
          <div className="mb-8">
             <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
             <p className="mt-1 text-gray-600">Ready to continue your learning journey?</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-transform hover:-translate-y-1 duration-200">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-lg p-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-2xl font-bold text-gray-900">{enrollments.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-transform hover:-translate-y-1 duration-200">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-lg p-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {enrollments.filter(e => e.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-transform hover:-translate-y-1 duration-200">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-lg p-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {enrollments.filter(e => e.status === 'active').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition-transform hover:-translate-y-1 duration-200">
            <div className="flex items-center">
              <div className="bg-purple-100 rounded-lg p-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Study Time</p>
                <p className="text-2xl font-bold text-gray-900">--</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enrolled Courses - Enhanced with detailed course cards */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <span className="mr-3 text-2xl">📚</span>
              My Courses ({enrollments.length})
            </h2>
            {user?.role !== 'admin' && (
                <Link
                to="/courses"
                className="bg-purple-600 text-white px-5 py-2.5 rounded-lg hover:bg-purple-700 transition duration-200 font-medium text-sm text-center shadow-sm hover:shadow-md"
                >
                Browse Catalog
                </Link>
            )}
          </div>
          
          {enrollments.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 sm:p-12 text-center">
              <div className="bg-purple-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-4xl">🎓</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Start Your Learning Journey</h3>
              <p className="text-gray-500 mb-8 max-w-md mx-auto">You haven't enrolled in any courses yet. Browse our catalog to find the perfect course for you.</p>
              <Link
                to="/courses"
                className="inline-flex items-center justify-center bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition duration-200 font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map(enrollment => {
                const course = enrollment?.courseId;
                if (!course) return null;

                const totalVideos = (course.videos?.length || 0) + (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
                const totalSections = course.sections?.length || 0;

                return (
                  <div key={enrollment._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col group h-full">
                    {/* Course Image */}
                    <div className="relative overflow-hidden aspect-video">
                      <Link to={`/courses/${course._id}/learn`}>
                        {course.imageUrl ? (
                          <img
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                            src={course.imageUrl}
                            alt={course.name}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-400 to-indigo-600 flex items-center justify-center">
                            <span className="text-white text-5xl">📚</span>
                          </div>
                        )}
                      </Link>
                      
                      {/* Status Badge */}
                      <div className="absolute top-3 right-3">
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full flex items-center shadow-sm backdrop-blur-md ${
                          enrollment.status === 'completed' 
                            ? 'bg-green-500/90 text-white' 
                            : 'bg-white/90 text-gray-800'
                        }`}>
                          {enrollment.status === 'completed' ? (
                             <>
                               <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"></path></svg>
                               Completed
                             </>
                          ) : (
                              <>
                                <span className={`w-2 h-2 rounded-full mr-1.5 ${enrollment.status === 'active' ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                                In Progress
                              </>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Course Content */}
                    <div className="p-5 flex flex-col flex-grow">
                      {/* Course Header */}
                      <div className="mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-[10px] uppercase tracking-wider font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-100">
                            {course.category}
                          </span>
                           <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${
                            course.level === 'beginner' ? 'bg-green-50 text-green-700 border-green-100' :
                            course.level === 'intermediate' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                            'bg-red-50 text-red-700 border-red-100'
                          }`}>
                            {course.level}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 leading-tight group-hover:text-purple-600 transition-colors">
                          <Link to={`/courses/${course._id}/learn`}>
                            {course.name}
                          </Link>
                        </h3>
                        <p className="text-sm text-gray-500 line-clamp-2">
                          {course.description}
                        </p>
                      </div>

                      {/* Progress Bar (Visual only for now since we don't have real progress data) */}
                       <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-gray-600">Course Progress</span>
                          <span className="font-medium text-purple-600">{enrollment.status === 'completed' ? '100%' : '0%'}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div 
                            className="bg-purple-600 h-1.5 rounded-full transition-all duration-1000" 
                            style={{ width: enrollment.status === 'completed' ? '100%' : '5%' }}
                          ></div>
                        </div>
                      </div>

                      {/* Course Meta Information */}
                      <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs text-gray-500 mb-5 pt-4 border-t border-gray-50">
                        <div className="flex items-center">
                          <span className="mr-1.5 text-gray-400">👨‍🏫</span>
                          <span className="truncate">{course.instructor}</span>
                        </div>
                        
                        <div className="flex items-center">
                          <span className="mr-1.5 text-gray-400">⏱️</span>
                          <span className="truncate">{course.duration || 'Self-paced'}</span>
                        </div>

                        <div className="flex items-center">
                          <span className="mr-1.5 text-gray-400">📽️</span>
                           <span>{totalVideos} {totalVideos === 1 ? 'Video' : 'Videos'}</span>
                        </div>
                         <div className="flex items-center">
                          <span className="mr-1.5 text-gray-400">📑</span>
                           <span>{totalSections} {totalSections === 1 ? 'Section' : 'Sections'}</span>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="mt-auto">
                        <Link
                          to={`/courses/${course._id}/learn`}
                          className={`w-full flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 border-2 ${
                            enrollment.status === 'completed' 
                             ? 'border-green-500 text-green-600 hover:bg-green-50'
                             : 'border-transparent bg-purple-600 text-white hover:bg-purple-700 shadow-md hover:shadow-lg'
                          }`}
                        >
                          {enrollment.status === 'completed' ? 'Review Course' : 'Continue Learning'}
                          {enrollment.status !== 'completed' && <span className="ml-2">→</span>}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
          </div>
          <div className="p-0">
            {enrollments.length === 0 ? (
               <div className="p-8 text-center text-gray-500">
                  <p>No recent activity.</p>
               </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {enrollments.slice(0, 5).map(enrollment => (
                  <div key={enrollment._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors flex items-start space-x-4">
                    <div className="flex-shrink-0 bg-blue-50 rounded-full p-2 mt-0.5">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        Enrolled in <Link to={`/courses/${enrollment.courseId?._id}/learn`} className="text-purple-600 hover:text-purple-800">{enrollment?.courseId?.name || 'Unknown course'}</Link>
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {new Date(enrollment.enrolledAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                     <div className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 hidden sm:block">
                        Enrollment
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
