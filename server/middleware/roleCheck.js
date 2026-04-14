export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Access denied. Required role: ${roles.join(' or ')}` 
      });
    }

    next();
  };
};

export const isStudent = (req, res, next) => {
  authorize('student', 'teacher', 'admin')(req, res, next);
};

export const isTeacher = (req, res, next) => {
  authorize('teacher', 'admin')(req, res, next);
};

export const isAdmin = (req, res, next) => {
  authorize('admin')(req, res, next);
};
