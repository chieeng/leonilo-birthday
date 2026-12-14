import { Fragment } from 'react';

/** Wraps each word so it can rise into place on scroll. See lib/scrollShow.js. */
export default function Words({ children }) {
  return children.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="rise"><span>{word}</span></span>
    </Fragment>
  ));
}
