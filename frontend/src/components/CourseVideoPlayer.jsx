import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

// Helper function to convert YouTube URL to embed URL
const getYouTubeEmbedUrl = (url) => {
  if (!url) return '';
  
  // Extract video ID from various YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  const videoId = (match && match[2].length === 11) ? match[2] : null;
  
  return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
};

const CourseVideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [completedVideos, setCompletedVideos] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState(new Set());

  useEffect(() => {
    const checkAccessAndFetchCourse = async () => {
      try {
        setLoading(true);

        // Fetch course data first for all users
        const response = await axios.get(`/courses/${id}`);
        setCourse(response.data);

        let authorized = false;
        if (user) {
          if (user.role === 'admin') {
            authorized = true;
          } else if (user.role === 'student') {
            const assignedRes = await axios.get('/courses/student/assigned');
            authorized = assignedRes.data.some(c => c._id === id);
          }
        }

        setIsAuthorized(authorized);

        if (authorized) {
          if (response.data.videos && response.data.videos.length > 0) {
            setCurrentVideoIndex(0);
          } else if (response.data.video1) {
            setCurrentVideoIndex(0);
          }
        }

      } catch (err) {
        console.error('Error checking access or fetching course:', err);
        setError('Failed to load course. The course may not exist.');
      } finally {
        setLoading(false);
      }
    };

      checkAccessAndFetchCourse();
  }, [id, user]);

  // Course sections with lessons
  const getCourseStructure = () => {
    if (!course) return [];
    
    // Use dynamic sections from course data, or fallback to default structure
    let sections = [];
    
    if (course.sections && Array.isArray(course.sections) && course.sections.length > 0) {
      // Use custom sections defined by admin
      sections = course.sections.map(section => ({
        id: section.id,
        title: section.title,
        lessons: []
      }));
    } else {
      // If no custom sections, dynamically create sections from video.section properties
      // and include hardcoded defaults if no videos have sections
      const uniqueVideoSections = new Set();
      if (course.videos && Array.isArray(course.videos)) {
        course.videos.forEach(video => {
          if (video.section && video.section.trim() !== '') {
            uniqueVideoSections.add(video.section.trim());
          }
        });
      }

      if (uniqueVideoSections.size > 0) {
        sections = Array.from(uniqueVideoSections).map(sectionId => ({
          id: sectionId,
          title: sectionId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '), // Convert 'getting-started' to 'Getting Started'
          lessons: []
        }));
        // Sort sections alphabetically by title for consistency
        sections.sort((a, b) => a.title.localeCompare(b.title));
      } else {
        // Fallback to a single default section if no custom sections and no video sections
        sections = [{ id: 'general', title: 'General', lessons: [] }];
      }
    }

    // Add legacy videos to the first section (or 'general' if it exists)
    const firstSectionId = sections.length > 0 ? sections[0].id : 'general';
    let firstSectionIndex = sections.findIndex(s => s.id === firstSectionId);

    // Ensure the first section exists if legacy videos are present and no sections were found
    if (firstSectionIndex === -1 && (course.video1 || course.video2)) {
      const newSection = { id: 'general', title: 'General', lessons: [] };
      sections.push(newSection);
      firstSectionIndex = sections.length - 1; // Get the index of the newly added section
    }

    if (course.video1 && firstSectionIndex !== -1) {
      sections[firstSectionIndex].lessons.push({ id: 'legacy-1', title: 'Introduction (Legacy)', duration: 'N/A', url: course.video1 });
    }
    if (course.video2 && firstSectionIndex !== -1) {
      sections[firstSectionIndex].lessons.push({ id: 'legacy-2', title: 'Course Overview (Legacy)', duration: 'N/A', url: course.video2 });
    }

    // Add dynamically added videos to their respective sections
    if (course.videos && Array.isArray(course.videos)) {
      course.videos.forEach((video, index) => {
        let targetSectionId = video.section && video.section.trim() !== '' ? video.section.trim() : firstSectionId;

        let sectionIndex = sections.findIndex(section => section.id === targetSectionId);

        // If the target section doesn't exist, create it dynamically
        if (sectionIndex === -1) {
          const newSection = {
            id: targetSectionId,
            title: targetSectionId.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
            lessons: []
          };
          sections.push(newSection);
          // Re-sort sections after adding a new one
          sections.sort((a, b) => a.title.localeCompare(b.title));
          sectionIndex = sections.findIndex(section => section.id === targetSectionId); // Get new index
        }

        if (sectionIndex !== -1) {
          sections[sectionIndex].lessons.push({
            id: `video-${video._id || index}`,
            title: video.title,
            duration: video.duration || 'N/A',
            url: video.url
          });
        }
      });
    }

    // Filter out empty sections or keep them for admin users
    if (user && user.role === 'admin') {
      return sections; // Admins see all sections, even empty ones
    } else {
      return sections.filter(section => section.lessons.length > 0);
    }
  };

  // Get all lessons flattened
  const getAllLessons = () => {
    const sections = getCourseStructure();
    return sections.flatMap(section => section.lessons);
  };

  const handleVideoClick = (index) => {
    setCurrentVideoIndex(index);
  };

  const markAsComplete = () => {
    setCompletedVideos(prev => new Set([...prev, currentVideoIndex]));
  };

  const toggleSection = (sectionId) => {
    setCollapsedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const getProgressPercentage = () => {
    const allLessons = getAllLessons();
    if (allLessons.length === 0) return 0;
    return Math.round((completedVideos.size / allLessons.length) * 100);
  };

  const getSectionProgress = (section) => {
    const completedCount = section.lessons.filter(lesson => 
      completedVideos.has(lesson.id - 1)
    ).length;
    return { completed: completedCount, total: section.lessons.length };
  };

  const getCurrentLesson = () => {
    const allLessons = getAllLessons();
    return allLessons[currentVideoIndex];
  };

  const goBack = () => {
    navigate(-1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <div className="text-lg text-gray-600">Loading course...</div>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <div className="text-xl text-red-600">{error || 'Course not found'}</div>
        </div>
      </div>
    );
  }

  const allLessons = getAllLessons();
  const currentLesson = getCurrentLesson();
  const progressPercentage = getProgressPercentage();
  const courseStructure = getCourseStructure();

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Modern Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={goBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{course?.name || 'Course'}</h1>
                {isAuthorized && user?.role !== 'admin' && (
                  <div className="text-sm text-gray-500 mt-1">
                    Your Progress: <span className="font-medium text-indigo-600">{completedVideos.size} of {allLessons.length} ({progressPercentage}%)</span>
                  </div>
                )}
              </div>
            </div>
            
            {isAuthorized && user?.role !== 'admin' && (
              <button
                onClick={markAsComplete}
                disabled={completedVideos.has(currentVideoIndex)}
                className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg font-medium transition-all ${
                  completedVideos.has(currentVideoIndex)
                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>{completedVideos.has(currentVideoIndex) ? 'Completed' : 'Mark as Complete'}</span>
              </button>
            )}
            {isAuthorized && user?.role === 'admin' && (
              <Link
                to={`/courses/${id}/edit`}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Course</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Modern Sidebar */}
        <div className="w-96 bg-white border-r border-gray-200 h-screen overflow-y-auto">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">{isAuthorized ? 'Course Content' : 'Course Preview'}</h2>

            <div className="space-y-3">
              {courseStructure.map((section) => {
                const isCollapsed = collapsedSections.has(section.id);
                const progress = getSectionProgress(section);

                return (
                  <div key={section.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Section Header */}
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <svg
                          className={`w-4 h-4 text-gray-500 transition-transform ${isCollapsed ? '' : 'rotate-90'}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="font-medium text-gray-900">{section.title}</span>
                      </div>
                      {isAuthorized ? (
                        <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                          {progress.completed}/{progress.total}
                        </div>
                      ) : (
                        <div className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
                          {section.lessons.length} lessons
                        </div>
                      )}
                    </button>

                    {/* Section Lessons */}
                    {!isCollapsed && (
                      <div className="bg-white">
                        {section.lessons.map((lesson) => {
                          if (isAuthorized) {
                            const globalIndex = allLessons.findIndex(l => l.id === lesson.id);
                            const isActive = currentVideoIndex === globalIndex;
                            const isCompleted = completedVideos.has(globalIndex);

                            return (
                              <button
                                key={lesson.id}
                                onClick={() => handleVideoClick(globalIndex)}
                                className={`w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-t border-gray-100 ${
                                  isActive ? 'bg-indigo-50 border-l-4 border-l-indigo-500' : ''}`}
                              >
                                <div className="flex items-center space-x-3">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                                    isCompleted
                                      ? 'bg-green-100 text-green-600'
                                      : isActive
                                        ? 'bg-indigo-100 text-indigo-600'
                                        : 'bg-gray-100 text-gray-500'
                                    }`}>
                                    {isCompleted ? (
                                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    ) : (
                                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-9-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                      </svg>
                                    )}
                                  </div>
                                  <div className="flex-1">
                                    <div className={`text-sm font-medium ${isActive ? 'text-indigo-700' : 'text-gray-900'}`}>
                                      {lesson.title}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">{lesson.duration}</div>
                                  </div>
                                </div>
                              </button>
                            );
                          } else {
                            // Render locked lesson
                            return (
                              <div
                                key={lesson.id}
                                className="w-full px-4 py-3 text-left border-t border-gray-100 cursor-not-allowed"
                              >
                                <div className="flex items-center space-x-3">
                                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium bg-gray-200 text-gray-500">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                    </svg>
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm font-medium text-gray-500">
                                      {lesson.title}
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">{lesson.duration}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          }
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
          {/* Lesson Title */}
          <div className="bg-white border-b border-gray-200 px-6 py-4">
            <h1 className="text-2xl font-semibold text-gray-900">{currentLesson?.title || 'Select a Lesson'}</h1>
            {currentLesson && (
              <div className="text-sm text-gray-500 mt-1">
                Lesson {currentVideoIndex + 1} of {allLessons.length} • {currentLesson.duration}
              </div>
            )}
          </div>

          {/* Video Player */}
          <div className="bg-black relative" style={{ height: 'calc(100vh - 140px)' }}>
            {isAuthorized && currentLesson && currentLesson.url && getYouTubeEmbedUrl(currentLesson.url) ? (
              <iframe
                src={getYouTubeEmbedUrl(currentLesson.url)}
                title={currentLesson.title}
                className="w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="flex items-center justify-center h-full text-white">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                    {isAuthorized ? (
                      <svg className="w-8 h-8 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M8 5v10l7-5-7-5z" />
                      </svg>
                    ) : (
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    )}
                  </div>
                  <h2 className="text-xl font-semibold mb-2">{isAuthorized ? 'Ready to Learn?' : 'Content Locked'}</h2>
                  <p className="text-gray-300">{isAuthorized ? 'Select a lesson from the sidebar to start watching' : 'Enroll in this course to watch the videos.'}</p>
                </div>
              </div>
            )}
            
            {/* Navigation Controls */}
            {isAuthorized && currentLesson && (
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setCurrentVideoIndex(Math.max(0, currentVideoIndex - 1))}
                    disabled={currentVideoIndex === 0}
                    className="flex items-center space-x-2 px-4 py-2 bg-black/60 backdrop-blur-sm text-white rounded-lg hover:bg-black/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    <span>Previous</span>
                  </button>
                  
                  <button
                    onClick={() => setCurrentVideoIndex(Math.min(allLessons.length - 1, currentVideoIndex + 1))}
                    disabled={currentVideoIndex === allLessons.length - 1}
                    className="flex items-center space-x-2 px-4 py-2 bg-black/60 backdrop-blur-sm text-white rounded-lg hover:bg-black/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseVideoPlayer;
