"use client";

const Toaster = () => {
  return (
    <div id="toaster-container" className="fixed top-4 right-4 z-50 pointer-events-none">
      {/* Toast notifications will be rendered here */}
    </div>
  );
};

export { Toaster };