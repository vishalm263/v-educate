import React from 'react'
import { useParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { Progress } from '../components/ui/progress'
import { 
  BookOpen, 
  Users, 
  Clock, 
  Star, 
  Play,
  Download,
  CheckCircle,
  User
} from 'lucide-react'

const CourseDetailPage = () => {
  const { id } = useParams()

  // Mock data - this will be replaced with actual API calls
  const course = {
    id: 1,
    title: 'Complete Web Development Bootcamp',
    description: 'Learn HTML, CSS, JavaScript, React, Node.js and more in this comprehensive course. Build real-world projects and deploy them to the cloud.',
    instructor: {
      name: 'John Smith',
      avatar: null,
      bio: 'Full-stack developer with 10+ years of experience'
    },
    price: 89.99,
    rating: 4.8,
    students: 12453,
    duration: '40 hours',
    level: 'Beginner',
    category: 'Web Development',
    lastUpdated: '2024-01-15',
    language: 'English',
    requirements: [
      'Basic computer skills',
      'No programming experience required',
      'Willingness to learn'
    ],
    objectives: [
      'Build responsive websites using HTML, CSS, and JavaScript',
      'Create dynamic web applications with React',
      'Develop backend APIs with Node.js and Express',
      'Deploy applications to the cloud',
      'Work with databases (MongoDB)'
    ],
    syllabus: [
      {
        module: 'HTML & CSS Fundamentals',
        lessons: [
          { title: 'Introduction to HTML', duration: 30, isPreview: true },
          { title: 'CSS Styling Basics', duration: 45, isPreview: false },
          { title: 'Responsive Design', duration: 60, isPreview: false }
        ]
      },
      {
        module: 'JavaScript Essentials',
        lessons: [
          { title: 'Variables and Functions', duration: 40, isPreview: false },
          { title: 'DOM Manipulation', duration: 50, isPreview: false },
          { title: 'Event Handling', duration: 35, isPreview: false }
        ]
      },
      {
        module: 'React Development',
        lessons: [
          { title: 'React Components', duration: 55, isPreview: false },
          { title: 'State Management', duration: 65, isPreview: false },
          { title: 'Building a Complete App', duration: 90, isPreview: false }
        ]
      }
    ]
  }

  const reviews = [
    {
      id: 1,
      student: 'Alice Johnson',
      rating: 5,
      comment: 'Excellent course! The instructor explains everything clearly.',
      date: '2024-01-10'
    },
    {
      id: 2,
      student: 'Bob Wilson',
      rating: 4,
      comment: 'Great content, but could use more practical exercises.',
      date: '2024-01-08'
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Course Header */}
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge>{course.category}</Badge>
              <Badge variant="outline">{course.level}</Badge>
            </div>
            <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
            <p className="text-lg text-muted-foreground mb-4">
              {course.description}
            </p>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{course.rating}</span>
                <span>({course.students.toLocaleString()} students)</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {course.duration}
              </div>
              <div className="flex items-center gap-1">
                <User className="h-4 w-4" />
                {course.instructor.name}
              </div>
            </div>
          </div>

          {/* Course Tabs */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
              <TabsTrigger value="instructor">Instructor</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>What you'll learn</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {course.objectives.map((objective, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{objective}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {course.requirements.map((requirement, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="w-1 h-1 bg-muted-foreground rounded-full mt-2 flex-shrink-0"></span>
                        {requirement}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="curriculum" className="space-y-4">
              {course.syllabus.map((module, moduleIndex) => (
                <Card key={moduleIndex}>
                  <CardHeader>
                    <CardTitle className="text-lg">{module.module}</CardTitle>
                    <CardDescription>
                      {module.lessons.length} lessons • {' '}
                      {module.lessons.reduce((total, lesson) => total + lesson.duration, 0)} minutes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <div 
                          key={lessonIndex}
                          className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <Play className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{lesson.title}</span>
                            {lesson.isPreview && (
                              <Badge variant="secondary" className="text-xs">
                                Preview
                              </Badge>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {lesson.duration} min
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="instructor" className="space-y-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-8 w-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">{course.instructor.name}</h3>
                      <p className="text-muted-foreground mb-4">{course.instructor.bio}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {course.students.toLocaleString()} students
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4" />
                          {course.rating} rating
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="reviews" className="space-y-4">
              <div className="flex items-center gap-4 mb-6">
                <div className="text-4xl font-bold">{course.rating}</div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className="h-4 w-4 fill-yellow-400 text-yellow-400" 
                      />
                    ))}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Based on {course.students.toLocaleString()} reviews
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-medium">{review.student}</div>
                          <div className="flex items-center gap-1 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star 
                                key={star}
                                className={`h-3 w-3 ${
                                  star <= review.rating 
                                    ? 'fill-yellow-400 text-yellow-400' 
                                    : 'text-muted-foreground'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {review.date}
                        </div>
                      </div>
                      <p className="text-sm">{review.comment}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Enrollment Card */}
          <Card>
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-primary mb-4">
                ${course.price}
              </div>
              <Button className="w-full mb-4">
                Enroll Now
              </Button>
              <div className="text-center text-sm text-muted-foreground mb-4">
                30-day money-back guarantee
              </div>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span>{course.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span>Level:</span>
                  <span>{course.level}</span>
                </div>
                <div className="flex justify-between">
                  <span>Language:</span>
                  <span>{course.language}</span>
                </div>
                <div className="flex justify-between">
                  <span>Students:</span>
                  <span>{course.students.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Course Includes */}
          <Card>
            <CardHeader>
              <CardTitle>This course includes:</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  <span>{course.duration} of video content</span>
                </div>
                <div className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  <span>Downloadable resources</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Lifetime access</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>Certificate of completion</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default CourseDetailPage
