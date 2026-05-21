"use server";

import { db } from "~/db";
import { serviceRatings, services, users } from "~/db/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";
import { getAuthenticatedUser } from "./auth";

/**
 * Generate CSV export of staff performance data
 */
export async function exportStaffPerformanceCSV(params: {
  period: 'month' | 'quarter' | 'year';
  year: number;
  month?: number;
  quarter?: number;
}): Promise<{ content: string; filename: string; mimeType: string }> {
  // Auth check - only SUPERADMIN can export
  const user = await getAuthenticatedUser();
  
  if (!user || user.role !== "SUPERADMIN") {
    throw new Error("Forbidden: SUPERADMIN access required");
  }

  const { period, year, month, quarter } = params;

  // Calculate date range
  let startDate: Date;
  let endDate: Date;
  let periodLabel: string;

  if (period === 'month' && month) {
    startDate = new Date(year, month - 1, 1);
    endDate = new Date(year, month, 0, 23, 59, 59);
    periodLabel = `${year}-${String(month).padStart(2, '0')}`;
  } else if (period === 'quarter' && quarter) {
    const startMonth = (quarter - 1) * 3;
    startDate = new Date(year, startMonth, 1);
    endDate = new Date(year, startMonth + 3, 0, 23, 59, 59);
    periodLabel = `${year}-Q${quarter}`;
  } else {
    startDate = new Date(year, 0, 1);
    endDate = new Date(year, 11, 31, 23, 59, 59);
    periodLabel = `${year}`;
  }

  // Query ratings with admin and service details
  const ratings = await db
    .select({
      adminId: serviceRatings.adminId,
      adminName: users.name,
      serviceName: services.name,
      rating: serviceRatings.rating,
      feedback: serviceRatings.feedback,
      createdAt: serviceRatings.createdAt,
    })
    .from(serviceRatings)
    .innerJoin(users, eq(serviceRatings.adminId, users.id))
    .innerJoin(services, eq(serviceRatings.serviceId, services.id))
    .where(
      and(
        gte(serviceRatings.createdAt, startDate.toISOString()),
        lte(serviceRatings.createdAt, endDate.toISOString())
      )
    )
    .orderBy(desc(serviceRatings.createdAt));

  // Aggregate by admin
  const adminStats = new Map<string, {
    adminId: string;
    adminName: string;
    totalRatings: number;
    sumRatings: number;
    ratings: number[];
  }>();

  for (const row of ratings) {
    const key = row.adminId;
    if (!adminStats.has(key)) {
      adminStats.set(key, {
        adminId: row.adminId,
        adminName: row.adminName || 'Unknown',
        totalRatings: 0,
        sumRatings: 0,
        ratings: [],
      });
    }
    const stats = adminStats.get(key)!;
    stats.totalRatings++;
    stats.sumRatings += row.rating;
    stats.ratings.push(row.rating);
  }

  // Generate CSV
  const csvRows: string[] = [];
  
  // Header
  csvRows.push('Admin ID,Admin Name,Total Ratings,Average Rating,Rating 1,Rating 2,Rating 3,Rating 4,Rating 5');

  // Data rows
  for (const [, stats] of adminStats) {
    const avgRating = (stats.sumRatings / stats.totalRatings).toFixed(2);
    const distribution = [1, 2, 3, 4, 5].map(r => stats.ratings.filter(rating => rating === r).length);
    
    csvRows.push(
      `"${stats.adminId}","${stats.adminName}",${stats.totalRatings},${avgRating},${distribution.join(',')}`
    );
  }

  const content = csvRows.join('\n');
  const filename = `staff-performance-${periodLabel}.csv`;

  return {
    content,
    filename,
    mimeType: 'text/csv',
  };
}
