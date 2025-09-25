import express from 'express';

export const errorHandler = (
  err: any, 
  req: express.Request, 
  res: express.Response, 
  next: express.NextFunction
): void => {
  console.error('Server error:', err);

  // Handle validation errors
  if (err.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: err.message || 'Validation failed',
      errors: err.details || []
    });
    return;
  }

  // Handle generic errors
  res.status(500).json({ 
    success: false,
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
};
