import { Pitch } from '../types/mlb';

interface PitchInfoProps {
  pitch: Pitch | null;
}

export default function PitchInfo({ pitch }: PitchInfoProps) {
  if (!pitch) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
        <h2 className="text-xl font-bold text-white mb-4">Pitch Details</h2>
        <p className="text-gray-400">Select a pitch to view details</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
      <h2 className="text-xl font-bold text-white mb-4">Pitch Details</h2>

      <div className="space-y-4">
        {/* Players */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-1">Matchup</h3>
          <p className="text-white">
            {pitch.pitcher?.fullName || 'Unknown'} vs{' '}
            {pitch.batter?.fullName || 'Unknown'}
          </p>
        </div>

        {/* Pitch Type */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-1">Type</h3>
          <p className="text-white text-lg font-bold">{pitch.pitchType}</p>
        </div>

        {/* Count */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-1">Count</h3>
          <p className="text-white">
            {pitch.count.balls}-{pitch.count.strikes}
          </p>
        </div>

        {/* Velocity */}
        {pitch.velocity.startSpeed && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">Velocity</h3>
            <p className="text-white">
              {pitch.velocity.startSpeed.toFixed(1)} mph
            </p>
          </div>
        )}

        {/* Spin Rate */}
        {pitch.spin.rate && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">Spin Rate</h3>
            <p className="text-white">{pitch.spin.rate.toFixed(0)} rpm</p>
          </div>
        )}

        {/* Break */}
        {pitch.break.length && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">Break</h3>
            <p className="text-white">
              {pitch.break.length.toFixed(1)} in
              {pitch.break.angle && ` @ ${pitch.break.angle.toFixed(1)}°`}
            </p>
          </div>
        )}

        {/* Coordinates */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 mb-1">Location</h3>
          <p className="text-white text-sm">
            H: {pitch.coordinates.pX?.toFixed(2) || 'N/A'} ft, V:{' '}
            {pitch.coordinates.pZ?.toFixed(2) || 'N/A'} ft
          </p>
        </div>

        {/* Movement */}
        {(pitch.coordinates.pfxX || pitch.coordinates.pfxZ) && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">Movement</h3>
            <p className="text-white text-sm">
              H: {pitch.coordinates.pfxX?.toFixed(2) || 'N/A'} ft, V:{' '}
              {pitch.coordinates.pfxZ?.toFixed(2) || 'N/A'} ft
            </p>
          </div>
        )}

        {/* Exit Velocity (if hit) */}
        {pitch.hitData.launchSpeed && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">
              Exit Velocity
            </h3>
            <p className="text-white">
              {pitch.hitData.launchSpeed.toFixed(1)} mph
              {pitch.hitData.launchAngle &&
                ` @ ${pitch.hitData.launchAngle.toFixed(1)}°`}
            </p>
          </div>
        )}

        {/* Result */}
        {pitch.result.description && (
          <div>
            <h3 className="text-sm font-semibold text-gray-400 mb-1">Result</h3>
            <p className="text-white text-sm">{pitch.result.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
