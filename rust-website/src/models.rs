use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Category {
    RedTeam,
    BlueTeam,
    General,
}

impl Category {
    pub fn as_str(self) -> &'static str {
        match self {
            Category::RedTeam => "red_team",
            Category::BlueTeam => "blue_team",
            Category::General => "general",
        }
    }

    pub fn from_str_opt(s: &str) -> Option<Self> {
        match s {
            "red_team" => Some(Category::RedTeam),
            "blue_team" => Some(Category::BlueTeam),
            "general" => Some(Category::General),
            _ => None,
        }
    }
}

/* ---------- Raw JSON input schemas ---------- */

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RawDatasetsFile {
    #[serde(default)]
    pub generated_at: String,
    #[serde(default)]
    pub categories: Vec<String>,
    #[serde(default)]
    pub category_labels: HashMap<String, String>,
    #[serde(default)]
    pub datasets: Vec<RawDataset>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RawDataset {
    pub id: String,
    pub name: String,
    pub path: String,
    pub category: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub readme: Option<String>,
    #[serde(default)]
    pub item_count: usize,
    #[serde(default)]
    pub items: Vec<RawItem>,
}

#[derive(Debug, Deserialize)]
pub struct RawItem {
    #[serde(default)]
    pub t: String,
    #[serde(default)]
    pub f: Option<Vec<(serde_json::Value, serde_json::Value)>>,
    #[serde(default)]
    pub b: Option<String>,
}

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct RawSourceInfo {
    pub url: Option<String>,
    pub search_url: Option<String>,
    pub author: Option<String>,
    pub license: Option<String>,
    #[serde(default)]
    pub verified: bool,
}

/* ---------- API Output schemas ---------- */

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatasetSource {
    pub url: Option<String>,
    pub search_url: String,
    pub author: Option<String>,
    pub license: Option<String>,
    pub verified: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatasetSummary {
    pub id: String,
    pub name: String,
    pub path: String,
    pub category: String,
    pub description: String,
    pub item_count: usize,
    pub source: DatasetSource,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub name_highlights: Vec<[usize; 2]>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub desc_highlights: Vec<[usize; 2]>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct MetaResponse {
    pub generated_at: String,
    pub categories: Vec<String>,
    pub category_labels: HashMap<String, String>,
    pub total_datasets: usize,
    pub total_items: usize,
    pub verified_sources: usize,
    pub datasets: Vec<DatasetSummary>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HighlightedField {
    pub key: String,
    pub value: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub key_highlights: Vec<[usize; 2]>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub value_highlights: Vec<[usize; 2]>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ItemHit {
    pub dataset_id: String,
    pub dataset_name: String,
    pub category: String,
    pub title: String,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub title_highlights: Vec<[usize; 2]>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub fields: Vec<HighlightedField>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub body: Option<String>,
    #[serde(skip_serializing_if = "Vec::is_empty")]
    pub body_highlights: Vec<[usize; 2]>,
    pub score: u32,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SearchResponse {
    pub query: String,
    pub category: String,
    pub took_ms: f64,
    pub total_datasets: usize,
    pub total_items: usize,
    pub offset: usize,
    pub limit: usize,
    pub has_more: bool,
    pub datasets: Vec<DatasetSummary>,
    pub items: Vec<ItemHit>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DatasetItemsResponse {
    pub dataset: DatasetSummary,
    pub query: String,
    pub took_ms: f64,
    pub total_items: usize,
    pub offset: usize,
    pub limit: usize,
    pub has_more: bool,
    pub items: Vec<ItemHit>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SourcesResponse {
    pub total_datasets: usize,
    pub verified_count: usize,
    pub sources: Vec<SourceRecordOut>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SourceRecordOut {
    pub id: String,
    pub name: String,
    pub category: String,
    pub item_count: usize,
    pub source: DatasetSource,
}
