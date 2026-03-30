# Lab Report Feature - Flow Documentation

## Overview

The Lab Report feature in PathoLabs follows a structured workflow for creating, managing, and finalizing laboratory test reports. This document outlines the complete flow based on LRMS requirements.

---

## Report Status System

The system uses **two statuses** only:

| Status | Description |
|--------|-------------|
| **Pending** | Report saved but not yet printed/finalized. Can edit, add tests, update results. |
| **Completed** | Report has been printed/finalized. Results are locked and cannot be edited. |

### Status Logic:
- **Pending**: Created via "Save as Pending" button (report saved but not printed)
- **Completed**: Created when user clicks "Create & Print" (report printed)
- Both pending and completed reports can be edited (pending only)
- Completed reports are locked for editing

---

## User Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        LAB REPORT MANAGEMENT FLOW                            │
└─────────────────────────────────────────────────────────────────────────────┘

  ┌──────────┐      ┌──────────────┐      ┌──────────┐
  │   Home   │──────│ All Reports  │──────│   New    │
  │  Page    │      │    List     │      │  Report  │
  └──────────┘      └──────────────┘      └──────────┘
                           │                    │
                           │                    ▼
                           │             ┌──────────────┐
                           │             │  Step 1:     │
                           │             │   Patient    │
                           │             │  Registration│
                           │             └──────────────┘
                           │                    │
                           ▼                    ▼
                      ┌────────────┐     ┌─────────────────┐
                      │   Edit     │     │    Register     │
                      │   Report   │     │     Patient      │
                      │  (Detail)  │     └─────────────────┘
                      └────────────┘            │
                           │                     ▼
                           │            ┌─────────────────┐
                           │            │  Step 2: Tests  │
                           │            │  + Save as     │
                           │            │   Pending       │
                           │            └─────────────────┘
                           │                     │
                           │                     ▼
                           │            ┌─────────────────┐
                           │            │  Step 3: Results│
                           │            │  + Create &     │
                           │            │    Print        │
                           │            └─────────────────┘
                           │                     │
                           ▼                     ▼
                      ┌──────────────────────────────┐
                      │        All Reports List       │
                      │    (Edit & Print Buttons)     │
                      └──────────────────────────────┘
```

---

## Detailed Flow Steps

### Step 1: Patient Registration

**Purpose:** Register a new patient before creating the lab report.

**Flow:**
1. User navigates to "Create New Report"
2. System shows patient registration form directly
3. User fills in required fields:
   - Full Name (required)
   - Age (required)
   - Gender (required)
   - Phone Number (required)
   - Email (optional)
   - Address (optional)
4. User clicks "Register Patient"
5. System validates and saves patient
6. Patient is registered and automatically proceeds to Step 2

---

### Step 2: Test Selection (with Save as Pending Option)

**Purpose:** Choose tests and optionally save as pending.

**Flow:**
1. User sees confirmation of registered patient
2. User selects tests from available catalog
3. User can see selected tests count and total price
4. **Actions Available:**
   - **Save as Pending** - Saves report without printing, status becomes "pending"
   - **Next: Enter Results** - Proceeds to results entry
5. User clicks "Next: Enter Results" to proceed

---

### Step 3: Enter Results & Finalize

**Purpose:** Input test values and create/print report.

**Flow:**
1. User enters results for each test parameter
2. System automatically detects abnormal values
3. User can add optional notes
4. User can apply discount percentage
5. **Actions Available:**
   - **Save as Pending** - Save report as pending (not printed)
   - **Create & Print** - Creates report and opens print dialog, status becomes "completed"

---

## All Reports List

**Purpose:** View and manage all lab reports with quick actions.

**Features:**
- Statistics dashboard (Total, Completed, Pending, Revenue)
- Table view with columns: Report ID, Patient, Tests, Amount, Status, Date

**Actions for Each Report:**
- **Edit Button** - 
  - For Pending reports: Opens edit page (`/lab-report/[id]/edit`) starting at test selection step
  - For Completed reports: Opens view page (`/lab-report/[id]`) - results are locked
- **Print Button** - Opens report detail page (`/lab-report/[id]`) with print option

---

## Report Detail View

**Purpose:** View, edit, save, and print individual reports.

**Available Actions (based on status):**

### Pending Reports:
- **Save** - Update results and save as pending
- **Print Report** - Open print dialog
- **Finalize & Print** - Finalize and print (changes status to completed)

### Completed Reports:
- **Print Report** - Print the finalized report
- (Results are locked for editing)

---

## Button Summary

### New Report Page:
| Location | Button | Action |
|----------|--------|--------|
| Step 3 (Results) | Save as Pending | Creates report with pending status |
| Step 3 (Results) | Create & Print | Creates report with completed status |

### All Reports Page:
| Location | Button | Action |
|----------|--------|--------|
| Table Row | Edit | Opens edit page (pending) or view page (completed) |
| Table Row | Print | Opens view page |

### Report Detail Page:
| Status | Button | Action |
|--------|--------|--------|
| Pending | Save | Saves current state |
| Pending | Print Report | Opens print dialog |
| Pending | Finalize & Print | Finalizes and prints |
| Completed | Print Report | Print the finalized report |

---

## Pages & Routes

| Route | Description |
|-------|-------------|
| `/` | Home page with navigation to features |
| `/lab-report` | List view of all reports with stats and Edit/Print actions |
| `/lab-report/new` | Create new report (3-step wizard) |
| `/lab-report/[id]/edit` | Edit pending report (starts at test selection) |
| `/lab-report/[id]` | View, print, finalize individual report |

---

## Edit Report Flow (for Pending Reports)

**Purpose:** Add more tests or update results for an existing pending report.

**Flow:**
1. User clicks "Edit" on a pending report from All Reports list
2. System opens edit page at Step 2 (Test Selection)
3. **Patient information is shown as read-only** - cannot change patient
4. **Step 2: Add/Remove Tests** - Shows existing tests pre-selected
   - Can add new tests
   - Can remove existing tests
   - Shows total price
5. **Step 3: Results** - Shows existing results pre-filled
   - Can enter/edit results for all selected tests
   - Can update notes and discount
   - Can save and update (marks as pending)

**Key Points:**
- Edit page starts at test selection (Step 2) - patient info is read-only
- Pre-populates existing tests and results
- Allows adding more tests to an existing report
- Saves report as "pending" status
- Completed reports cannot be edited

---

## Technical Implementation

- **Print:** Browser print dialog with print-optimized CSS
- **Save as Pending:** Updates report status to 'pending'
- **Create & Print:** Updates report status to 'completed'
- **Abnormal Detection:** Automatic highlighting with * indicator

---

## Future Enhancements

- Backend/Database integration (Supabase)
- PDF generation server-side
- Session isolation for multi-user
- Income dashboard
- Pending report queue with age indicators
- Notification for approaching draft expiry