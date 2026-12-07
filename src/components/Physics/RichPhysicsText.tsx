import React from 'react';
import RichMathText from './RichMathText';

interface RichPhysicsTextProps {
  text?: string | null;
  recallMode?: boolean;
  className?: string;
  pillClassName?: string;
}

export const RichPhysicsText: React.FC<RichPhysicsTextProps> = (props) => {
  return <RichMathText {...props} />;
};

export default RichPhysicsText;
