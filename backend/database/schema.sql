-- Bins Master Table
CREATE TABLE bins (
    bin_id VARCHAR(50) PRIMARY KEY,
    location_name VARCHAR(200) NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    zone_id VARCHAR(50) NOT NULL,
    zone_type VARCHAR(50) NOT NULL, -- 'residential', 'commercial', 'park', 'transit'
    capacity_liters INTEGER NOT NULL DEFAULT 240,
    install_date TIMESTAMP NOT NULL DEFAULT NOW(),
    status VARCHAR(20) DEFAULT 'active',
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Collections (TimescaleDB Hypertable - Note: On Supabase standard, this is just a regular table unless Timescale extension is enabled. We will treat as regular for now unless extension is active)
CREATE TABLE collections (
    collection_id SERIAL PRIMARY KEY,
    bin_id VARCHAR(50) NOT NULL REFERENCES bins(bin_id),
    collected_at TIMESTAMP NOT NULL,
    fill_level_percent INTEGER NOT NULL CHECK (fill_level_percent >= 0 AND fill_level_percent <= 100),
    crew_id VARCHAR(50),
    route_id VARCHAR(50),
    photo_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Bin Archetypes (ML Output)
CREATE TABLE bin_archetypes (
    bin_id VARCHAR(50) PRIMARY KEY REFERENCES bins(bin_id),
    archetype VARCHAR(50) NOT NULL, -- 'steady_residential', 'weekend_spike', 'weekday_heavy', 'event_driven', 'unpredictable'
    confidence_score DECIMAL(5,4),
    avg_fill_rate_per_day DECIMAL(5,2),
    variance DECIMAL(5,2),
    weekday_avg DECIMAL(5,2),
    weekend_avg DECIMAL(5,2),
    last_updated TIMESTAMP DEFAULT NOW(),
    training_data_points INTEGER,
    metadata JSONB
);

-- Predictions Cache
CREATE TABLE predictions (
    prediction_id SERIAL PRIMARY KEY,
    bin_id VARCHAR(50) NOT NULL REFERENCES bins(bin_id),
    prediction_date DATE NOT NULL,
    predicted_fill_level INTEGER CHECK (predicted_fill_level >= 0 AND predicted_fill_level <= 100),
    confidence_score DECIMAL(5,4),
    overflow_risk VARCHAR(20), -- 'low', 'medium', 'high', 'critical'
    hours_until_overflow INTEGER,
    recommended_collection_date DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(bin_id, prediction_date)
);

-- Routes
CREATE TABLE routes (
    route_id VARCHAR(50) PRIMARY KEY,
    route_date DATE NOT NULL,
    priority VARCHAR(20) NOT NULL, -- 'high', 'medium', 'low'
    truck_id VARCHAR(50),
    driver_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'assigned', 'in_progress', 'completed'
    estimated_distance_km DECIMAL(6,2),
    estimated_duration_hours DECIMAL(4,2),
    estimated_cost DECIMAL(10,2),
    actual_distance_km DECIMAL(6,2),
    actual_duration_hours DECIMAL(4,2),
    efficiency_score INTEGER,
    bins_count INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    started_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Route Bins (Junction table)
CREATE TABLE route_bins (
    route_bin_id SERIAL PRIMARY KEY,
    route_id VARCHAR(50) NOT NULL REFERENCES routes(route_id),
    bin_id VARCHAR(50) NOT NULL REFERENCES bins(bin_id),
    sequence_order INTEGER NOT NULL,
    expected_fill_level INTEGER,
    actual_fill_level INTEGER,
    collected BOOLEAN DEFAULT FALSE,
    collected_at TIMESTAMP,
    UNIQUE(route_id, bin_id)
);

-- Alerts
CREATE TABLE alerts (
    alert_id SERIAL PRIMARY KEY,
    bin_id VARCHAR(50) REFERENCES bins(bin_id),
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL, -- 'critical', 'warning', 'info'
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW(),
    acknowledged_at TIMESTAMP,
    acknowledged_by VARCHAR(100),
    resolved_at TIMESTAMP,
    metadata JSONB
);

-- Pattern Insights
CREATE TABLE pattern_insights (
    insight_id SERIAL PRIMARY KEY,
    zone_id VARCHAR(50),
    zone_type VARCHAR(50),
    insight_type VARCHAR(100),
    description TEXT,
    metric_value DECIMAL(10,2),
    confidence DECIMAL(5,4),
    detected_at TIMESTAMP DEFAULT NOW(),
    metadata JSONB
);

-- Crew Members
CREATE TABLE crews (
    crew_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW()
);

-- Crew Performance
CREATE TABLE crew_performance (
    crew_id VARCHAR(50) REFERENCES crews(crew_id),
    performance_date DATE,
    reports_submitted INTEGER DEFAULT 0,
    accuracy_score DECIMAL(5,4),
    streak_days INTEGER DEFAULT 0,
    gamification_points INTEGER DEFAULT 0,
    badges JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    PRIMARY KEY(crew_id, performance_date)
);

-- System Metrics (Daily aggregation)
CREATE TABLE system_metrics (
    metric_date DATE PRIMARY KEY,
    total_collections INTEGER DEFAULT 0,
    unnecessary_collections INTEGER DEFAULT 0,
    trips_saved INTEGER DEFAULT 0,
    distance_saved_km DECIMAL(8,2) DEFAULT 0,
    cost_saved DECIMAL(10,2) DEFAULT 0,
    co2_reduced_kg DECIMAL(8,2) DEFAULT 0,
    prediction_accuracy DECIMAL(5,4),
    created_at TIMESTAMP DEFAULT NOW()
);

-- System Settings
CREATE TABLE system_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT NOW(),
    updated_by VARCHAR(100)
);

-- Insert default settings
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
('city_name', 'Mumbai Municipal Corporation', 'Organization name'),
('timezone', 'Asia/Kolkata', 'System timezone'),
('currency', 'INR', 'Currency code'),
('truck_capacity_liters', '5000', 'Standard truck capacity'),
('max_working_hours', '8', 'Maximum shift duration'),
('fuel_cost_per_km', '12', 'Fuel cost in local currency'),
('labor_cost_per_hour', '400', 'Labor cost in local currency'),
('overflow_threshold', '85', 'Fill percentage threshold for alerts'),
('prediction_window_days', '7', 'Days to predict ahead'),
('confidence_threshold', '0.70', 'Minimum prediction confidence'),
('pattern_analysis_cron', '0 */6 * * *', 'Pattern analysis schedule'),
('route_optimization_cron', '0 4 * * *', 'Route optimization schedule');
