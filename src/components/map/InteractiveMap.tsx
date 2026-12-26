import React, { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import { getCountryByNumericCode } from '../../data/countryRepository';
import { REGION_LABELS, type Country, type RegionId } from '../../types/country';

interface InteractiveMapProps {
  regionFilter: RegionId | 'all';
  selectedCountry: Country | null;
  soccerCountries: Country[];
  onSelectCountry: (country: Country) => void;
}

const VIEW_BOXES: Record<RegionId | 'all', string> = {
  all: '0 0 960 480',
  asia: '540 70 360 250',
  europe: '410 40 210 155',
  africa: '390 165 250 255',
  'north-america': '70 30 330 230',
  'south-america': '210 215 220 255',
  oceania: '660 245 280 205',
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  regionFilter,
  selectedCountry,
  soccerCountries,
  onSelectCountry,
}) => {
  const { projection, pathGen, features } = useMemo(() => {
    const proj = geoNaturalEarth1().scale(170).translate([480, 255]);
    const gen = geoPath(proj);
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    const geo = feature(topology, topology.objects.countries);
    return { projection: proj, pathGen: gen, features: geo.features };
  }, []);

  const visiblePins = useMemo(() => {
    return soccerCountries.filter(
      (c) => regionFilter === 'all' || c.region === regionFilter
    );
  }, [soccerCountries, regionFilter]);

  return (
    <svg
      className="map-svg"
      viewBox={VIEW_BOXES[regionFilter]}
      role="img"
      aria-label="せかい地図（国をタップしてえらべます）"
    >
      <g>
        {features.map((feat, idx) => {
          const idStr = feat.id != null ? String(feat.id) : '';
          const country = idStr ? getCountryByNumericCode(idStr) : undefined;
          const d = pathGen(feat);
          if (!d) return null;

          const isSelected =
            selectedCountry != null && country?.code === selectedCountry.code;
          const isMatchRegion =
            !country || regionFilter === 'all' || country.region === regionFilter;

          let fill = '#d7e3ec';
          if (country) {
            fill = isSelected
              ? '#ef4444'
              : country.soccer
                ? REGION_LABELS[country.region].color
                : '#b8d5c9';
          }

          return (
            <path
              key={idStr || idx}
              d={d}
              className="map-country-path"
              fill={fill}
              opacity={isMatchRegion ? 1 : 0.28}
              onClick={() => {
                if (country) onSelectCountry(country);
              }}
            >
              {country && <title>{country.name}</title>}
            </path>
          );
        })}
      </g>

      <g>
        {visiblePins.map((c) => {
          const coords = projection([c.latLng[1], c.latLng[0]]);
          if (!coords) return null;
          const [x, y] = coords;
          const isSelected = selectedCountry?.code === c.code;
          const radius = regionFilter === 'all' ? 5.5 : 4.2;

          return (
            <g
              key={c.code}
              className="map-pin"
              transform={`translate(${x}, ${y})`}
              onClick={() => onSelectCountry(c)}
            >
              <circle
                r={isSelected ? radius * 1.45 : radius}
                fill={isSelected ? '#ef4444' : '#ffffff'}
                stroke="#0a7a43"
                strokeWidth={1.6}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={regionFilter === 'all' ? 7 : 5.5}
                style={{ pointerEvents: 'none' }}
              >
                ⚽
              </text>
              <title>{`${c.name}（${c.soccer?.teamNickname ?? ''}）`}</title>
            </g>
          );
        })}
      </g>
    </svg>
  );
};
