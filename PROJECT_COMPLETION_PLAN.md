# OSC Timer — Project Completion Plan

Generated: 2025-11-29
Current Status: Beta (7.5/10)
Target Status: Production Ready (9/10)

---

## 📋 PHASE 1: Critical Fixes (Week 1)
Priority: HIGH | Effort: Low-Medium

### 1.1 Error Handling
- [ ] Add try-catch wrappers in all IPC handlers (electron/main.cjs)
- [ ] Add null checks in useTimerEngine.ts onTick callback
- [ ] Add null checks in useDisplayConfig.ts
- [ ] Add null checks in useOscConfig.ts and useHttpConfig.ts
- [ ] Create ErrorBoundary component for React tree
- [ ] Add fallback UI for when Electron API is unavailable

### 1.2 Memory Leak Prevention
- [ ] Add cleanup functions to all useEffect hooks that subscribe to IPC
- [ ] Implement unsubscribe mechanism in preload.cjs
- [ ] Verify no listeners accumulate on hot reload (dev mode)

### 1.3 Security Hardening
- [ ] Make ELECTRON_DISABLE_SECURITY_WARNINGS conditional (dev only)
- [ ] Add Content-Security-Policy header to HTTP server
- [ ] Validate all IPC inputs in main.cjs before processing
- [ ] Sanitize OSC address inputs (prevent injection)

---

## 📋 PHASE 2: Code Quality (Week 2)
Priority: MEDIUM | Effort: Medium

### 2.1 Constants & Configuration
- [ ] Create src/constants.ts with all magic numbers
  - Default ports (OSC: 9000, HTTP: 4173, WS: 12345)
  - Tick interval (100ms)
  - Timer limits
  - UI size presets
- [ ] Create electron/config.cjs for main process constants
- [ ] Replace all hardcoded values with constants

### 2.2 Type Safety Improvements
- [ ] Remove duplicate DisplayConfigPartial in oscTimerAPI.d.ts
- [ ] Add strict null checks to tsconfig.json
- [ ] Replace `any` types with proper types (OscLogEntry.args)
- [ ] Create shared types file for Timer/Display/OSC configs
- [ ] Add return types to all functions

### 2.3 Code Cleanup
- [ ] Remove commented-out code in DesignControls.tsx
- [ ] Remove commented-out code in FontSelector.tsx
- [ ] Ensure consistent code formatting (run Prettier)
- [ ] Remove unused imports across all files
- [ ] Add JSDoc comments to public hook functions

---

## 📋 PHASE 3: Testing (Week 3)
Priority: MEDIUM | Effort: High

### 3.1 Unit Tests Setup
- [ ] Install Vitest: npm install -D vitest @testing-library/react jsdom
- [ ] Configure vitest.config.ts
- [ ] Add test scripts to package.json

### 3.2 Unit Tests - Core Logic
- [ ] Test timerEngine.cjs
  - startCountup / startCountdown / stop / reset
  - setPreset mode switching
  - setExternalValue
  - getState returns correct structure
- [ ] Test formatTime utility function
- [ ] Test computeCountdownMs utility function

### 3.3 Component Tests
- [ ] Test Button.tsx variants and states
- [ ] Test Input.tsx with different types
- [ ] Test Toggle.tsx checked/unchecked states
- [ ] Test ModeSelector.tsx mode switching
- [ ] Test CountdownControls.tsx input validation

### 3.4 Integration Tests
- [ ] Test IPC communication flow (mock Electron)
- [ ] Test WebSocket broadcast functionality
- [ ] Test OSC message parsing

---

## 📋 PHASE 4: UX Improvements (Week 4)
Priority: MEDIUM | Effort: Medium

### 4.1 Loading States
- [ ] Add loading indicator while connecting to main process
- [ ] Add loading state to ServerSettings Apply button
- [ ] Add loading state to OscSettings Apply button
- [ ] Show connection status for WebSocket clients

### 4.2 Error Feedback
- [ ] Show toast/notification on OSC connection error
- [ ] Show toast/notification on HTTP server error
- [ ] Show validation errors inline for port inputs
- [ ] Add "connection lost" banner if IPC fails

### 4.3 User Experience
- [ ] Add keyboard shortcuts (Space = Start/Stop, R = Reset)
- [ ] Add confirmation dialog for Reset when timer is running
- [ ] Remember last used settings (persist to electron-store)
- [ ] Add "Copy URL" button in ServerSettings

---

## 📋 PHASE 5: Documentation (Week 5)
Priority: LOW | Effort: Medium

### 5.1 User Documentation
- [ ] Update README.md with:
  - Installation instructions
  - Development setup
  - Build instructions
  - Screenshots
- [ ] Create CHANGELOG.md
- [ ] Create docs/OSC_PROTOCOL.md (move from README)
- [ ] Create docs/HTTP_API.md

### 5.2 Developer Documentation
- [ ] Add JSDoc to all exported functions
- [ ] Document IPC message format
- [ ] Document WebSocket message format
- [ ] Create CONTRIBUTING.md
- [ ] Create architecture diagram (Mermaid)

### 5.3 In-App Help
- [ ] Add tooltips to settings controls
- [ ] Add help icon with OSC command examples
- [ ] Add "Getting Started" modal for first launch

---

## 📋 PHASE 6: Build & Distribution (Week 6)
Priority: LOW | Effort: Medium

### 6.1 Build Configuration
- [ ] Test production build: npm run dist
- [ ] Configure electron-builder.yml for Windows
- [ ] Configure electron-builder.yml for Linux
- [ ] Add app icons for all platforms
- [ ] Configure auto-updater (optional)

### 6.2 Release Preparation
- [ ] Set proper version in package.json (1.0.0)
- [ ] Create GitHub release workflow
- [ ] Test installation on clean machines
- [ ] Create demo video/GIF

### 6.3 Platform Testing
- [ ] Test on macOS (Apple Silicon)
- [ ] Test on macOS (Intel)
- [ ] Test on Windows 10/11
- [ ] Test on Ubuntu/Debian

---

## 📋 OPTIONAL: Future Enhancements
Priority: BACKLOG | For Version 2.0+

### Features
- [ ] Multiple timer instances
- [ ] Timer presets (save/load configurations)
- [ ] MIDI input support
- [ ] Timecode (SMPTE) display mode
- [ ] Custom themes/skins
- [ ] Multi-language support (i18n)

### Technical
- [ ] Add Storybook for UI components
- [ ] Add E2E tests with Playwright
- [ ] Add performance monitoring
- [ ] Migrate to Electron Forge
- [ ] Add crash reporting (Sentry)

---

## 📊 Progress Tracker

| Phase | Status | Completion |
|-------|--------|------------|
| Phase 1: Critical Fixes | Not Started | 0% |
| Phase 2: Code Quality | Not Started | 0% |
| Phase 3: Testing | Not Started | 0% |
| Phase 4: UX Improvements | Not Started | 0% |
| Phase 5: Documentation | Not Started | 0% |
| Phase 6: Build & Distribution | Not Started | 0% |

---

## 🎯 Definition of Done

The project is "Production Ready" when:

1. ✅ All Phase 1 tasks completed (no critical bugs)
2. ✅ All Phase 2 tasks completed (clean codebase)
3. ✅ Core unit tests passing (>70% coverage on timerEngine)
4. ✅ App builds successfully for macOS
5. ✅ README has clear installation instructions
6. ✅ No ESLint errors or warnings
7. ✅ Tested by at least 2 real users

---

## 📝 Notes

- Focus on Phases 1-2 first — they have the highest impact
- Phase 3 (Testing) can be done incrementally alongside other work
- Phase 6 can be started early if you need to share builds
- Optional features should wait until core is stable

Good luck! 🚀
