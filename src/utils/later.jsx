import React, { lazy, useState } from 'react';

/** Like React.lazy, but a part that is already downloaded shows at once instead of leaving an empty moment first. */
export function later(load) {
  let ready = null;
  const fetch = () => load().then((m) => {
    ready = m.default;
    return m;
  });
  const Later = lazy(fetch);
  function View(props) {
    const [Now] = useState(() => ready || Later);
    return <Now {...props} />;
  }
  return { load: fetch, View };
}
