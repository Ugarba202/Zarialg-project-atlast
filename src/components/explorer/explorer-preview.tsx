"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  ChevronDown,
  LayoutGrid,
  List,
  Map,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { categories } from "@/lib/categories";
import { previewState, previewUrl, statuses, type Change } from "@/lib/explorer/preview";
import { hasPosition, type MapConfig } from "@/lib/explorer/locations";
import { categoryStyles } from "../category-index";
import { PreviewMap } from "../map/preview-map";
import { GoogleProjectMap } from "../map/google-project-map";
import { ProjectCard, Summary } from "./project-card";
import { DetailPreview } from "./detail-preview";

export function ExplorerPreview({ config }: { config?: MapConfig }) {
  const params = useSearchParams();
  const review = params.get("demo") === "1" ? undefined : config;
  const { category, status, query, matches, selected, list, detail } = previewState(
    params,
    review?.locations,
  );
  const search = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const lastAction = useRef<HTMLElement | null>(null);
  const isFiltered = Boolean(category || status || query);

  function update(changes: Change, push = false) {
    const url = previewUrl(window.location.search, changes);
    if (push) window.history.pushState({ fromExplorer: true }, "", url);
    else window.history.replaceState(null, "", url);
  }

  function filter(changes: Change) {
    update({ ...changes, selected: null });
    results.current?.scrollTo(0, 0);
  }

  function clear() {
    filter({ category: null, q: null, status: null });
  }

  function select(id: string) {
    update({ selected: id, view: null, details: null });
  }

  function details(id: string) {
    lastAction.current = document.activeElement as HTMLElement;
    // Make the originating record part of the URL before entering the detail view.
    update({ selected: id });
    update({ details: "1" }, true);
  }

  useEffect(() => {
    if (search.current && search.current.value !== query) search.current.value = query;
  }, [query]);

  useEffect(() => {
    const strip = tabs.current;
    const tab = strip?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (strip && tab) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }, [category]);

  useEffect(() => {
    const panel = results.current;
    const item = panel?.querySelector<HTMLElement>('[data-selected="true"]');
    if (!item || !panel) return;
    const top = item.offsetTop;
    if (top < panel.scrollTop || top + item.offsetHeight > panel.scrollTop + panel.clientHeight) {
      panel.scrollTop = top - 8;
    }
  }, [selected, list]);

  useEffect(() => {
    if (detail) {
      document.querySelector<HTMLElement>(".preview-detail button")?.focus();
      window.scrollTo(0, 0);
    } else if (lastAction.current) {
      const action = lastAction.current;
      lastAction.current = null;
      if (action.getClientRects().length) action.focus();
      else document.querySelector<HTMLElement>('.map-pin[aria-pressed="true"]')?.focus();
    }
  }, [detail]);

  return (
    <div className="atlas-explorer">
      <div className="preview-notice">
        <span>Not an official government website.</span>
        <span>
          {review
            ? "Local review · Locations awaiting verification"
            : "Fictional examples · Google Maps unavailable"}
        </span>
      </div>
      {detail && (
        <DetailPreview
          project={detail}
          list={list}
          onBack={() =>
            window.history.state?.fromExplorer ? window.history.back() : update({ details: null })
          }
          showMap={() => update({ details: null, view: null })}
        />
      )}
      <div
        className="explorer-workspace"
        hidden={Boolean(detail)}
        data-view={list ? "list" : "map"}
      >
        <h1 className="sr-only">{category?.label ?? "Explore projects"}</h1>
        <div className="category-strip" role="group" aria-label="Project category" ref={tabs}>
          <button type="button" aria-pressed={!category} onClick={() => filter({ category: null })}>
            <LayoutGrid size={17} aria-hidden />
            All projects
          </button>
          {categories.map((item) => {
            const Icon = categoryStyles[item.id].Icon;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item}
                onClick={() => filter({ category: item.id })}
              >
                <Icon size={18} aria-hidden />
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="explorer-filters">
          <div className="project-search">
            <Search size={19} aria-hidden />
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects…"
              maxLength={100}
              ref={search}
              defaultValue={query}
              onChange={(event) => filter({ q: event.currentTarget.value })}
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  filter({ q: null });
                  search.current?.focus();
                }}
              >
                <X size={18} aria-hidden />
              </button>
            )}
          </div>
          <div className="filter-row">
            <label className="status-filter">
              <SlidersHorizontal size={16} aria-hidden />
              <select
                aria-label="Project status"
                value={status ?? ""}
                onChange={(event) => filter({ status: event.target.value })}
              >
                <option value="">All statuses</option>
                {statuses.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              <ChevronDown size={15} aria-hidden />
            </label>
            <button type="button" className="reset-filters" disabled={!isFiltered} onClick={clear}>
              <RotateCcw size={15} aria-hidden />
              Reset
            </button>
          </div>
        </div>
        <div className="mobile-switch" role="group" aria-label="Choose view">
          <button type="button" aria-pressed={!list} onClick={() => update({ view: null })}>
            <Map size={16} aria-hidden /> Map
          </button>
          <button type="button" aria-pressed={list} onClick={() => update({ view: "list" })}>
            <List size={17} aria-hidden /> List ({matches.length})
          </button>
        </div>
        <div className="project-results">
          <div className="result-heading">
            <h2>{category ? category.label + " projects" : "All projects"}</h2>
            <span role="status">
              {matches.length}{" "}
              {review
                ? matches.length === 1
                  ? "location"
                  : "locations"
                : matches.length === 1
                  ? "example"
                  : "examples"}
            </span>
          </div>
          {matches.length ? (
            <ul
              ref={results}
              className="result-items"
              aria-label={review ? "Review locations" : "Fictional projects"}
            >
              {matches.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  selected={selected === project}
                  onSelect={() => select(project.id)}
                  onDetails={() => details(project.id)}
                />
              ))}
            </ul>
          ) : null}
        </div>
        {(review || matches.length > 0) && (
          <div className="map-area" hidden={!matches.length}>
            {review ? (
              <GoogleProjectMap
                apiKey={review.apiKey}
                mapId={review.mapId}
                locations={matches.filter(hasPosition)}
                selected={selected}
                select={select}
                showList={() => update({ view: "list" })}
                details={details}
                close={() => update({ selected: "none" })}
              />
            ) : (
              <PreviewMap
                key={JSON.stringify([category?.id, status, query])}
                projects={matches}
                selected={selected}
                select={select}
                details={details}
                close={() => update({ selected: "none" })}
              />
            )}
            <div className={review ? "mobile-summary review-summary" : "mobile-summary"}>
              {selected ? (
                <Summary
                  project={selected}
                  close={() => update({ selected: "none" })}
                  onDetails={() => details(selected.id)}
                />
              ) : (
                <p>
                  {review
                    ? "Choose a location on the map or in the list."
                    : "Select a pin or open the project list."}
                </p>
              )}
            </div>
          </div>
        )}
        {!matches.length && <EmptyResults review={Boolean(review)} clear={clear} />}
      </div>
    </div>
  );
}

function EmptyResults({ review, clear }: { review: boolean; clear: () => void }) {
  return (
    <div className="no-results">
      <Search size={24} aria-hidden />
      <p>
        {review
          ? "No review locations match these filters."
          : "No fictional projects match these filters."}
      </p>
      <button className="text-link" onClick={clear} type="button">
        Clear filters
      </button>
    </div>
  );
}
