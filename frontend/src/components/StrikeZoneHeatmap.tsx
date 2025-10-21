import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Pitch, STRIKE_ZONE, PITCH_TYPE_COLORS } from '../types/mlb';

interface StrikeZoneHeatmapProps {
  pitches: Pitch[];
  width?: number;
  height?: number;
}

export default function StrikeZoneHeatmap({
  pitches,
  width = 400,
  height = 400,
}: StrikeZoneHeatmapProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || pitches.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 20, bottom: 40, left: 60 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create scales
    const xScale = d3
      .scaleLinear()
      .domain([-2, 2]) // Horizontal range in feet
      .range([0, innerWidth]);

    const yScale = d3
      .scaleLinear()
      .domain([1, 4]) // Vertical range in feet (bottom to top of zone)
      .range([innerHeight, 0]);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Draw strike zone
    const zoneWidth = STRIKE_ZONE.width;
    const zoneHeight = STRIKE_ZONE.top - STRIKE_ZONE.bottom;

    g.append('rect')
      .attr('x', xScale(-zoneWidth / 2))
      .attr('y', yScale(STRIKE_ZONE.top))
      .attr('width', xScale(zoneWidth / 2) - xScale(-zoneWidth / 2))
      .attr('height', yScale(STRIKE_ZONE.bottom) - yScale(STRIKE_ZONE.top))
      .attr('fill', 'none')
      .attr('stroke', '#00ff00')
      .attr('stroke-width', 2);

    // Draw home plate
    const plateWidth = 17 / 12; // 17 inches in feet
    const platePoints = [
      [0, 1],
      [plateWidth / 2, 1.2],
      [plateWidth / 2, 0.8],
      [0, 0.6],
      [-plateWidth / 2, 0.8],
      [-plateWidth / 2, 1.2],
    ];

    g.append('polygon')
      .attr(
        'points',
        platePoints.map((p) => `${xScale(p[0])},${yScale(p[1])}`).join(' ')
      )
      .attr('fill', 'white')
      .attr('opacity', 0.8);

    // Draw pitches
    pitches.forEach((pitch) => {
      if (pitch.coordinates.pX !== null && pitch.coordinates.pZ !== null) {
        g.append('circle')
          .attr('cx', xScale(pitch.coordinates.pX))
          .attr('cy', yScale(pitch.coordinates.pZ))
          .attr('r', 4)
          .attr('fill', PITCH_TYPE_COLORS[pitch.pitchType] || '#888888')
          .attr('opacity', 0.6)
          .attr('stroke', 'white')
          .attr('stroke-width', 0.5)
          .on('mouseover', function (event) {
            d3.select(this).attr('r', 6).attr('opacity', 1);

            // Show tooltip
            const tooltip = d3.select('body').append('div')
              .attr('class', 'tooltip')
              .style('position', 'absolute')
              .style('background', 'rgba(0, 0, 0, 0.8)')
              .style('color', 'white')
              .style('padding', '8px')
              .style('border-radius', '4px')
              .style('font-size', '12px')
              .style('pointer-events', 'none')
              .style('z-index', '1000')
              .html(`
                <strong>${pitch.pitchType}</strong><br/>
                ${pitch.velocity.startSpeed?.toFixed(1)} mph<br/>
                ${pitch.pitcher?.fullName || 'Unknown'}
              `)
              .style('left', (event.pageX + 10) + 'px')
              .style('top', (event.pageY - 10) + 'px');
          })
          .on('mouseout', function () {
            d3.select(this).attr('r', 4).attr('opacity', 0.6);
            d3.selectAll('.tooltip').remove();
          });
      }
    });

    // Add axes
    const xAxis = d3.axisBottom(xScale).ticks(8);
    const yAxis = d3.axisLeft(yScale).ticks(8);

    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .attr('color', '#999');

    g.append('g')
      .call(yAxis)
      .attr('color', '#999');

    // Add labels
    g.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 35)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .text('Horizontal Position (ft)');

    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -45)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .text('Height (ft)');

  }, [pitches, width, height]);

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <h3 className="text-lg font-bold text-white mb-4">Strike Zone View</h3>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        style={{ background: '#0a0e27' }}
      />
    </div>
  );
}
