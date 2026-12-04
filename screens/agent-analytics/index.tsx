import React from 'react';
import { useState, useEffect } from 'react';
import styles from './index.module.css';

// Template cơ bản cho UI và animation
const AgentAnalyticsPage: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState({
    successRate: 0,
    responseTime: 0,
    errors: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  // Simulate data fetching with animation
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // Simulate API call with mock data
        const mockData = {
          successRate: Math.random() * 90 + 10,
          responseTime: Math.random() * 500 + 100,
          errors: Math.floor(Math.random() * 20)
        };
        setAnalyticsData(mockData);
      } catch (err) {
        // Handle error by logging or showing a message
        console.error('Error fetching analytics data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Agent Analytics</h1>
      </div>
      <div className={styles.content}>
        {isLoading && <div className={styles.loadingSpinner}>Loading data...</div>}
        
        <div className={styles.summaryCard}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Success Rate:</span>
            <span className={styles.summaryValue}>{analyticsData.successRate.toFixed(1)}%</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Response Time:</span>
            <span className={styles.summaryValue}>{analyticsData.responseTime} ms</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Errors:</span>
            <span className={styles.summaryValue}>{analyticsData.errors}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentAnalyticsPage;