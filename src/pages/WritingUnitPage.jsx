import React, { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import WritingStudio from '../features/writing/WritingStudio';
import { hasContent, loadContent, loadedContent } from '../utils/content';

function Unit({ skillId }) {
  const [data, setData] = useState(() => loadedContent('writing', skillId));
  const [error, setError] = useState(null);

  useEffect(() => {
    let live = true;
    loadContent('writing', skillId).then((d) => live && setData(d), (e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [skillId]);

  if (error) throw error; // the page guard in App offers a way out
  return data ? <WritingStudio rawData={data} skillId={skillId} /> : <div className="app-wait" />;
}

/** One writing format, such as the notice or the letter to the editor. */
export default function WritingUnitPage() {
  const { skillId } = useParams();
  if (!hasContent('writing', skillId)) return <Navigate to="/subjects/english/dashboard" replace />;
  return <Unit key={skillId} skillId={skillId} />;
}
