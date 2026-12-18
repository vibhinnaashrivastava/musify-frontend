import React from "react";

export const CardSkeletons = ({ count = 6 }) => (
  <div className="card-grid">
    {Array.from({ length: count }).map((_, index) => (
      <div className="skeleton-card" key={index}>
        <div className="skeleton skeleton-img" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line short" />
      </div>
    ))}
  </div>
);

export const ListSkeletons = ({ count = 5 }) => (
  <div className="song-list">
    {Array.from({ length: count }).map((_, index) => (
      <div className="song-row" key={index}>
        <div className="skeleton" style={{ width: 20, height: 14 }} />
        <div className="song-main">
          <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 6 }} />
          <div style={{ flex: 1 }}>
            <div className="skeleton skeleton-line" />
            <div className="skeleton skeleton-line xshort" />
          </div>
        </div>
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line xshort" />
      </div>
    ))}
  </div>
);

const Loading = () => <CardSkeletons />;
export default Loading;
