import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

// Import Swiper React components
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';



const Home = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const [allRes, assignedRes] = await Promise.all([
          axios.get('/courses'),
          user && user.role === 'student' ? axios.get('/courses/student/assigned') : Promise.resolve({ data: [] })
        ]);
        // Show only the first 3 published/all-visible courses
        const data = Array.isArray(allRes.data) ? allRes.data : [];
        const visible = data.filter(c => c && (c.published === undefined || c.published === true));
        setCourses(visible.slice(0, 3));
        setAssignedCourses(assignedRes.data || []);
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, [user]);

  const testimonials = [
    {
      quote: "IftiinHub transformed my career. The hands-on projects and expert instructors gave me the confidence to land my dream job as a software engineer.",
      name: "sacdiyo maxamed",
      title: "Full Stack Developer"
    },
    {
      quote: "The flexible learning schedule allowed me to learn at my own pace. The community is incredibly supportive, and I've made connections that will last a lifetime.",
      name: "Jamac xasan",
      title: "UX/UI Designer"
    },
    {
      quote: "I went from a complete beginner to building complex applications. The curriculum is top-notch and always up-to-date with the latest industry trends.",
      name: "maxamed xasan",
      title: "Mobile App Developer"
    }
  ];

  return (
    <div className="bg-white">
      {/* Hero Section with Slider */}
      <Swiper
        modules={[Navigation, Pagination, Autoplay, EffectFade]}
        spaceBetween={0}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        effect="fade"
        className="h-[60vh] md:h-[80vh] w-full"
      >
        <SwiperSlide>
          <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=2070&auto=format&fit=crop')` }}>
            <div className="h-full w-full bg-purple bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white px-4">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">Unlock Your Potential</h1>
                <p className="text-lg md:text-xl mb-8">Join IftiinHub and start your journey in the world of technology today.</p>
                <Link to="/courses" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300">
                  Explore Courses
                </Link>
              </div>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1550439062-609e1531270e?q=80&w=2070&auto=format&fit=crop')` }}>
            <div className="h-full w-full bg-purple bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white px-4">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">Learn from Industry Experts</h1>
                <p className="text-lg md:text-xl mb-8">Our instructors are professionals with real-world experience.</p>
                <Link to="/about" className="bg-transparent border-2 border-white hover:bg-white hover:text-purple-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300">
                  Meet Our Team
                </Link>
              </div>
            </div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?q=80&w=2070&auto=format&fit=crop')` }}>
            <div className="h-full w-full bg-purple bg-opacity-50 flex items-center justify-center">
              <div className="text-center text-white px-4">
                <h1 className="text-4xl md:text-6xl font-bold mb-4">Build Real-World Projects</h1>
                <p className="text-lg md:text-xl mb-8">Apply your skills by building a portfolio of impressive projects.</p>
                <Link to="/register" className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition duration-300">
                  Sign Up Now
                </Link>
              </div>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>

      {/* Featured Courses Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Featured Courses
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              Start your learning journey with our most popular courses.
            </p>
          </div>
          <div className="mt-12">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
                <div className="text-xl text-gray-700">Loading courses...</div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {courses.map(course => {
                  const isEnrolled = user?.role === 'student' && assignedCourses.some(c => c?._id === course?._id);
                  const isAdmin = user?.role === 'admin';
                  const linkTo = `/courses/${course._id}/learn`;

                  let buttonText = 'Preview Course';
                  let buttonClass = 'bg-indigo-600 hover:bg-indigo-700';

                  if (isAdmin) {
                    buttonText = 'Manage Course';
                    buttonClass = 'bg-blue-600 hover:bg-blue-700';
                  } else if (isEnrolled) {
                    buttonText = 'Start Learning';
                    buttonClass = 'bg-green-600 hover:bg-green-700';
                  }

                  const totalVideos = (course.videos?.length || 0) + (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
                  const totalSections = course.sections?.length || 0;

                  return (
                    <div key={course._id} className="bg-white rounded-xl shadow-md ring-1 ring-gray-100 overflow-hidden transform hover:-translate-y-1 hover:shadow-xl transition-all duration-200 flex flex-col">
                      <Link to={linkTo}>
                        <img 
                          src={course.imageUrl || 'https://via.placeholder.com/400x225'} 
                          alt={course.name} 
                          className="h-44 w-full object-cover"
                        />
                      </Link>
                      <div className="p-4 flex flex-col flex-grow">
                        <div className="flex-grow">
                          <p className="text-xs font-semibold text-purple-600">{course.category}</p>
                          <h3 className="mt-1 text-lg font-semibold text-gray-900 line-clamp-2">{course.name}</h3>
                          <p className="mt-0.5 text-xs text-gray-500">By {course.instructor}</p>
                          <p className="mt-2 text-sm text-gray-600 line-clamp-2">{(course.description || '').substring(0, 90)}</p>
                          <div className="flex items-center justify-between text-xs text-gray-500 mt-3 border-t border-gray-100 pt-3">
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path></svg>
                              {totalSections} {totalSections === 1 ? 'Section' : 'Sections'}
                            </span>
                            <span className="flex items-center">
                              <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
                              {totalVideos} {totalVideos === 1 ? 'Video' : 'Videos'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-4">
                          <div className="flex justify-between items-center mb-3">
                            <span className={`capitalize px-2.5 py-0.5 text-[10px] font-bold rounded-full ${course.level === 'beginner' ? 'bg-green-100 text-green-800' : course.level === 'intermediate' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                              {course.level}
                            </span>
                            <span className="text-xl font-bold text-gray-900">${course.price}</span>
                          </div>
                          <Link to={linkTo} className={`w-full flex items-center justify-center px-6 py-2.5 border border-transparent text-sm font-medium rounded-md text-white transition-colors ${buttonClass}`}>
                            {buttonText}
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              What Our Students Say
            </h2>
          </div>
          <div className="mt-12">
            <Swiper
              modules={[Pagination]}
              spaceBetween={30}
              slidesPerView={1}
              pagination={{ clickable: true }}
              breakpoints={{
                768: {
                  slidesPerView: 2,
                },
                1024: {
                  slidesPerView: 3,
                },
              }}
            >
              {testimonials.map((testimonial, index) => (
                <SwiperSlide key={index}>
                  <div className="bg-gray-50 rounded-lg p-8 h-full flex flex-col">
                    <svg className="h-12 w-12 text-purple-400" fill="currentColor" viewBox="0 0 32 32" aria-hidden="true">
                      <path d="M9.352 4C4.456 7.456 1 13.12 1 19.36c0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L9.352 4zm16.512 0c-4.896 3.456-8.352 9.12-8.352 15.36 0 5.088 3.072 8.064 6.624 8.064 3.36 0 5.856-2.688 5.856-5.856 0-3.168-2.208-5.472-5.088-5.472-.576 0-1.344.096-1.536.192.48-3.264 3.552-7.104 6.624-9.024L25.864 4z" />
                    </svg>
                    <blockquote className="mt-6 text-gray-600 flex-grow">
                      <p>{testimonial.quote}</p>
                    </blockquote>
                    <footer className="mt-6">
                      <p className="font-semibold text-gray-900">{testimonial.name}</p>
                      <p className="text-gray-500">{testimonial.title}</p>
                    </footer>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;