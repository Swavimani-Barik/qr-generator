import React, { useState, useRef, useCallback } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import './App.css';

const COLORS = [
  { fg: '#0f0c29', bg: '#ffffff', label: 'Classic' },
  { fg: '#6c63ff', bg: '#ffffff', label: 'Purple' },
  { fg: '#00b894', bg: '#ffffff', label: 'Mint' },
  { fg: '#e84393', bg: '#ffffff', label: 'Pink' },
  { fg: '#f39c12', bg: '#ffffff', label: 'Amber' },
  { fg: '#ffffff', bg: '#0f0c29', label: 'Dark' },
];

const ERROR_LEVELS = ['L', 'M', 'Q', 'H'];

function App() {
  const [inputText, setInputText] = useState('');
  const [qrValue, setQrValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [colorScheme, setColorScheme] = useState(COLORS[0]);
  const [errorLevel, setErrorLevel] = useState('M');
  const [qrSize, setQrSize] = useState(280);
  const [showQR, setShowQR] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [inputError, setInputError] = useState('');

  const qrRef = useRef(null);
  const inputRef = useRef(null);

  const handleGenerate = useCallback(() => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setInputError('Please enter a URL or text to generate a QR code.');
      inputRef.current?.focus();
      return;
    }
    setInputError('');
    setIsGenerating(true);

    // Simulate a brief loading animation
    setTimeout(() => {
      setQrValue(trimmed);
      setShowQR(true);
      setIsGenerating(false);
    }, 400);
  }, [inputText]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleGenerate();
  };

  const handleDownload = useCallback(() => {
    if (!qrRef.current) return;
    const canvas = qrRef.current.querySelector('canvas');
    if (!canvas) return;

    // Create a padded download canvas for a polished look
    const padding = 24;
    const offscreen = document.createElement('canvas');
    offscreen.width = canvas.width + padding * 2;
    offscreen.height = canvas.height + padding * 2;
    const ctx = offscreen.getContext('2d');

    // Background fill
    ctx.fillStyle = colorScheme.bg;
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);

    // Draw original QR
    ctx.drawImage(canvas, padding, padding);

    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = offscreen.toDataURL('image/png');
    link.click();

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  }, [colorScheme]);

  const handleClear = () => {
    setInputText('');
    setQrValue('');
    setShowQR(false);
    setInputError('');
    inputRef.current?.focus();
  };

  return (
    <div className="app">
      {/* Animated background orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <main className="main-wrapper">
        {/* Header */}
        <header className="hero-header">
          <div className="hero-badge">
            <span className="badge-dot" />
            Free &amp; Instant
          </div>
          <h1 className="hero-title">
            <span className="title-gradient">QR Code</span> Generator
          </h1>
          <p className="hero-subtitle">
            Turn any URL or text into a beautiful, scannable QR code in seconds.
          </p>
        </header>

        {/* Card */}
        <div className="card">
          {/* Input Section */}
          <div className="input-section">
            <label htmlFor="qr-input" className="input-label">
              Enter URL or Text
            </label>
            <div className={`input-wrapper ${inputError ? 'has-error' : ''}`}>
              <span className="input-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </span>
              <input
                id="qr-input"
                ref={inputRef}
                type="text"
                className="text-input"
                placeholder="https://example.com or any text..."
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (inputError) setInputError('');
                }}
                onKeyDown={handleKeyDown}
                aria-describedby={inputError ? 'input-error-msg' : undefined}
              />
              {inputText && (
                <button className="clear-btn" onClick={handleClear} aria-label="Clear input">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
            {inputError && (
              <p id="input-error-msg" className="error-msg" role="alert">
                {inputError}
              </p>
            )}
          </div>

          {/* Customization Row */}
          <div className="customize-row">
            {/* Color Schemes */}
            <div className="customize-group">
              <span className="customize-label">Color Style</span>
              <div className="color-swatches">
                {COLORS.map((c) => (
                  <button
                    key={c.label}
                    id={`color-${c.label.toLowerCase()}`}
                    className={`swatch ${colorScheme.label === c.label ? 'swatch-active' : ''}`}
                    style={{ background: c.fg, border: `3px solid ${c.bg}`, outline: colorScheme.label === c.label ? '2px solid #6c63ff' : '2px solid transparent' }}
                    onClick={() => setColorScheme(c)}
                    title={c.label}
                    aria-label={`Color scheme: ${c.label}`}
                  />
                ))}
              </div>
            </div>

            {/* Error Correction */}
            <div className="customize-group">
              <span className="customize-label">Error Correction</span>
              <div className="ec-buttons">
                {ERROR_LEVELS.map((level) => (
                  <button
                    key={level}
                    id={`ec-level-${level}`}
                    className={`ec-btn ${errorLevel === level ? 'ec-btn-active' : ''}`}
                    onClick={() => setErrorLevel(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Slider */}
            <div className="customize-group">
              <span className="customize-label">Size: {qrSize}px</span>
              <input
                id="qr-size-slider"
                type="range"
                min="180"
                max="400"
                step="20"
                value={qrSize}
                onChange={(e) => setQrSize(Number(e.target.value))}
                className="size-slider"
                aria-label="QR code size"
              />
            </div>
          </div>

          {/* Generate Button */}
          <button
            id="generate-btn"
            className={`generate-btn ${isGenerating ? 'btn-loading' : ''}`}
            onClick={handleGenerate}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <span className="spinner" />
                Generating…
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                </svg>
                Generate QR Code
              </>
            )}
          </button>

          {/* QR Output */}
          {showQR && qrValue && (
            <div className="qr-output" id="qr-output-section">
              <div className="qr-output-header">
                <h2 className="qr-ready-title">
                  <span className="ready-icon">✓</span> Your QR Code is Ready!
                </h2>
                <p className="qr-value-preview" title={qrValue}>
                  {qrValue.length > 50 ? qrValue.substring(0, 50) + '…' : qrValue}
                </p>
              </div>

              <div
                className="qr-canvas-wrapper"
                ref={qrRef}
                style={{ background: colorScheme.bg }}
              >
                <QRCodeCanvas
                  value={qrValue}
                  size={qrSize}
                  fgColor={colorScheme.fg}
                  bgColor={colorScheme.bg}
                  level={errorLevel}
                  includeMargin={true}
                  id="qr-canvas"
                />
              </div>

              <p className="scan-hint">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4M12 16h.01" />
                </svg>
                Point your phone camera at the QR code to scan it
              </p>

              <button
                id="download-btn"
                className={`download-btn ${downloadSuccess ? 'download-success' : ''}`}
                onClick={handleDownload}
              >
                {downloadSuccess ? (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Downloaded!
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    Download as PNG
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Digital Heroes Button */}
        <a
          id="digital-heroes-btn"
          href="https://digitalheroesco.com"
          target="_blank"
          rel="noopener noreferrer"
          className="digital-heroes-btn"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          Built for Digital Heroes
        </a>

        {/* Footer */}
        <footer className="footer" id="site-footer">
          <div className="footer-content">
            <p className="footer-name">SWAVIMANI BARIK</p>
            <a href="mailto:shinyswavi2009@gmail.com" className="footer-email">
              shinyswavi2009@gmail.com
            </a>
            <p className="footer-copy">© {new Date().getFullYear()} All rights reserved.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;
