import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { BookOpen, Users, Clock, Star } from 'lucide-react'

const CoursesPage = () => {
  // Mock data - this will be replaced with actual API calls
  const courses = [
    {
      id: 1,
      title: 'Complete Web Development Bootcamp',
      description: 'Learn HTML, CSS, JavaScript, React, Node.js and more in this comprehensive course.',
      instructor: 'John Smith',
      price: 89.99,
      rating: 4.8,
      students: 12453,
      duration: '40 hours',
      level: 'Beginner',
      category: 'Web Development',
      thumbnail: null
    },
    {
      id: 2,
      title: 'Data Science and Machine Learning',
      description: 'Master Python, pandas, scikit-learn, and build real-world ML projects.',
      instructor: 'Sarah Johnson',
      price: 129.99,
      rating: 4.9,
      students: 8732,
      duration: '60 hours',
      level: 'Intermediate',
      category: 'Data Science',
      thumbnail: null
    },
    {
      id: 3,
      title: 'UI/UX Design Masterclass',
      description: 'Learn design principles, Figma, user research, and create amazing interfaces.',
      instructor: 'Mike Chen',
      price: 99.99,
      rating: 4.7,
      students: 6421,
      duration: '35 hours',
      level: 'Beginner',
      category: 'Design',
      thumbnail: null
    }
  ]

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Explore Courses</h1>
        <p className="text-muted-foreground">
          Discover courses from experienced instructors and advance your skills
        </p>
      </div>

      {/* Filters and Search - Placeholder for Phase 3 */}
      <div className="mb-8 p-4 bg-muted/50 rounded-lg">
        <p className="text-sm text-muted-foreground">
          🚧 Course filters and search functionality will be implemented in Phase 3
        </p>
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            {/* Thumbnail Placeholder */}
            <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/40 relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <BookOpen className="h-12 w-12 text-primary" />
              </div>
              <Badge className="absolute top-4 left-4">
                {course.category}
              </Badge>
              <Badge 
                variant="outline" 
                className="absolute top-4 right-4 bg-background"
              >
                {course.level}
              </Badge>
            </div>

            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{course.rating}</span>
                  <span className="text-sm text-muted-foreground">
                    ({course.students.toLocaleString()})
                  </span>
                </div>
                <div className="text-2xl font-bold text-primary">
                  ${course.price}
                </div>
              </div>
              <CardTitle className="line-clamp-2">{course.title}</CardTitle>
              <CardDescription className="line-clamp-2">
                {course.description}
              </CardDescription>
              <div className="text-sm text-muted-foreground">
                by {course.instructor}
              </div>
            </CardHeader>

            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {course.students.toLocaleString()}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {course.duration}
                  </div>
                </div>
              </div>
              <Button className="w-full">
                Enroll Now
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination Placeholder */}
      <div className="mt-12 p-4 bg-muted/50 rounded-lg text-center">
        <p className="text-sm text-muted-foreground">
          📄 Pagination will be implemented in Phase 3
        </p>
      </div>
    </div>
  )
}

export default CoursesPage
