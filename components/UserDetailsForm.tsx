'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserDetails } from '@/types';
import { User, Mail, Stethoscope } from 'lucide-react';

interface UserDetailsFormProps {
  onSubmit: (details: UserDetails) => void;
  isLoading?: boolean;
}

export function UserDetailsForm({ onSubmit, isLoading }: UserDetailsFormProps) {
  const [details, setDetails] = useState<UserDetails>({
    name: '',
    email: '',
    role: undefined,
  });

  const [errors, setErrors] = useState<Partial<UserDetails>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<UserDetails> = {};

    if (!details.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!details.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit(details);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto glass-morphism animate-slide-up">
      <CardHeader className="text-center space-y-2">
        <div className="w-16 h-16 mx-auto medical-gradient rounded-full flex items-center justify-center mb-4">
          <Stethoscope className="w-8 h-8 text-white" />
        </div>
        <CardTitle className="text-2xl font-bold text-gray-800">Welcome</CardTitle>
        <CardDescription className="text-gray-600">
          Please provide your details to begin the eye disease analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-gray-700">
              Full Name *
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="name"
                type="text"
                placeholder="Enter your full name"
                value={details.name}
                onChange={(e) => setDetails({ ...details, name: e.target.value })}
                className={`pl-10 ${errors.name ? 'border-red-500' : ''}`}
                disabled={isLoading}
              />
            </div>
            {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Email Address *
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email address"
                value={details.email}
                onChange={(e) => setDetails({ ...details, email: e.target.value })}
                className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                disabled={isLoading}
              />
            </div>
            {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="text-sm font-medium text-gray-700">
              Role (Optional)
            </Label>
            <Select
              value={details.role}
              onValueChange={(value: 'patient' | 'doctor') =>
                setDetails({ ...details, role: value })
              }
              disabled={isLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="patient">Patient</SelectItem>
                <SelectItem value="doctor">Doctor</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            type="submit"
            className="w-full medical-gradient hover:opacity-90 transition-opacity"
            disabled={isLoading}
          >
            Continue to Upload
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}