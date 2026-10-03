-- ============================================================================
-- Flyway Migration V4: Complaint, Anonymous Complaint & Suggestion System
-- Module: Complaint Management (Core USP of Campus Care)
-- Database: MySQL 8.0+ compatible / H2 compatible
-- ============================================================================

-- 1. Complaint Categories
CREATE TABLE IF NOT EXISTS complaint_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Categories
INSERT INTO complaint_categories (code, name, description) VALUES
('HOSTEL', 'Hostel', 'Hostel rooms, maintenance, warden and accommodation issues'),
('FOOD_MESS', 'Food & Mess', 'Cafeteria, dining hall hygiene and food quality issues'),
('ELECTRICITY', 'Electricity', 'Power outages, electrical fittings, fans and AC issues'),
('WATER', 'Water Supply', 'Drinking water, washroom supply, heaters and plumbing issues'),
('INTERNET_WIFI', 'Internet & Wi-Fi', 'Campus Wi-Fi connectivity, speed and lab internet issues'),
('CLASSROOM', 'Classroom', 'Projectors, whiteboards, seating, ventilation and acoustics'),
('FACULTY_ACADEMIC', 'Faculty & Academics', 'Course coverage, lecture schedules and academic concerns'),
('LIBRARY', 'Library', 'Books availability, reading rooms and digital library access'),
('TRANSPORT', 'Transport', 'College buses, shuttles, timing and parking facilities'),
('SECURITY', 'Security & Safety', 'Campus entry/exit, safety patrols and emergency help'),
('MAINTENANCE', 'General Maintenance', 'Carpentry, painting, lifts, civil works and repairs'),
('CLEANLINESS', 'Cleanliness & Sanitation', 'Washroom hygiene, waste disposal and campus cleanliness'),
('INFRASTRUCTURE', 'Infrastructure & Labs', 'Lab equipment, sports grounds and building amenities'),
('OTHER', 'Other / General', 'Other issues and suggestions not covered above');

-- 2. Complaints Table
CREATE TABLE IF NOT EXISTS complaints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id VARCHAR(50) NOT NULL UNIQUE,
    complaint_type VARCHAR(30) NOT NULL DEFAULT 'NORMAL_COMPLAINT',
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    category_id BIGINT NOT NULL,
    department_id BIGINT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(30) NOT NULL DEFAULT 'SUBMITTED',
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    additional_info_requested BOOLEAN NOT NULL DEFAULT FALSE,
    assigned_department_id BIGINT NULL,
    assigned_to_user_id BIGINT NULL,
    assigned_by_user_id BIGINT NULL,
    assigned_at TIMESTAMP NULL,
    first_reviewed_at TIMESTAMP NULL,
    first_responded_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    closed_at TIMESTAMP NULL,
    resolution_summary TEXT NULL,
    reopened_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_category FOREIGN KEY (category_id) REFERENCES complaint_categories (id),
    CONSTRAINT fk_complaint_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_assigned_dept FOREIGN KEY (assigned_department_id) REFERENCES departments (id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_assigned_user FOREIGN KEY (assigned_to_user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_complaint_assigned_by FOREIGN KEY (assigned_by_user_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX idx_complaint_ticket ON complaints (ticket_id);
CREATE INDEX idx_complaint_status ON complaints (status);
CREATE INDEX idx_complaint_priority ON complaints (priority);
CREATE INDEX idx_complaint_category ON complaints (category_id);
CREATE INDEX idx_complaint_assigned_user ON complaints (assigned_to_user_id);
CREATE INDEX idx_complaint_created ON complaints (created_at);

-- 3. Complaint Identity Mappings (Protected Decoupled Identity)
CREATE TABLE IF NOT EXISTS complaint_identity_mappings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    tracking_hash VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cim_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_cim_student FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_cim_student ON complaint_identity_mappings (student_id);
CREATE INDEX idx_cim_hash ON complaint_identity_mappings (tracking_hash);

-- 4. Complaint Messages (Thread: Public replies, Admin responses, Additional info, Internal notes)
CREATE TABLE IF NOT EXISTS complaint_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    sender_role VARCHAR(30) NOT NULL,
    is_anonymous_sender BOOLEAN NOT NULL DEFAULT FALSE,
    message_type VARCHAR(40) NOT NULL DEFAULT 'PUBLIC_REPLY',
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cm_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_cm_sender FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_cm_complaint ON complaint_messages (complaint_id);
CREATE INDEX idx_cm_type ON complaint_messages (message_type);

-- 5. Complaint Attachments
CREATE TABLE IF NOT EXISTS complaint_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    message_id BIGINT NULL,
    file_key VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    uploader_id BIGINT NOT NULL,
    is_anonymous_uploader BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ca_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_ca_message FOREIGN KEY (message_id) REFERENCES complaint_messages (id) ON DELETE SET NULL,
    CONSTRAINT fk_ca_uploader FOREIGN KEY (uploader_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_ca_complaint ON complaint_attachments (complaint_id);

-- 6. Complaint Timeline Events (Audit & Activity Trail)
CREATE TABLE IF NOT EXISTS complaint_timeline_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    actor_id BIGINT NULL,
    actor_display_name VARCHAR(100) NOT NULL,
    is_internal_only BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cte_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_cte_actor FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX idx_cte_complaint ON complaint_timeline_events (complaint_id);
CREATE INDEX idx_cte_created ON complaint_timeline_events (created_at);

-- 7. Complaint Reopen Requests
CREATE TABLE IF NOT EXISTS complaint_reopen_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    reviewed_by_id BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    admin_notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_crr_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_crr_student FOREIGN KEY (student_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_crr_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX idx_crr_complaint ON complaint_reopen_requests (complaint_id);
CREATE INDEX idx_crr_status ON complaint_reopen_requests (status);

-- 8. Complaint Feedback & Rating
CREATE TABLE IF NOT EXISTS complaint_feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL UNIQUE,
    rating INT NOT NULL,
    comments TEXT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cf_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE
);

CREATE INDEX idx_cf_complaint ON complaint_feedbacks (complaint_id);
