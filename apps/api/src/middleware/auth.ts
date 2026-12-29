import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: string[];
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'unauthorized',
      message: 'Authentication token is required.',
      requestId: req.requestId,
    });
  }

  const token = authHeader.slice(7);
  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as AccessTokenPayload;
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      roles: decoded.roles,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'invalid_token',
      message: 'Session expired or invalid token.',
      requestId: req.requestId,
    });
  }
}
