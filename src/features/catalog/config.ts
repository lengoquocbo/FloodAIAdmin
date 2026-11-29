import type { Collection, Field } from "@/lib/contracts";
export const catalogConfig: Record<
  Collection,
  { label: string; fields: Field[]; columns: { key: string; label: string }[] }
> = {
  areas: {
    label: "Khu vực hành chính",
    columns: [
      { key: "name", label: "Tên khu vực" },
      { key: "code", label: "Mã" },
      { key: "level", label: "Cấp" },
      { key: "isActive", label: "Trạng thái" },
      { key: "weatherLatitude", label: "Vĩ độ thời tiết" },
      { key: "weatherLongitude", label: "Kinh độ thời tiết" },
    ],
    fields: [
      { key: "code", label: "Mã khu vực", required: true, immutable: true },
      { key: "name", label: "Tên khu vực", required: true },
      { key: "level", label: "Cấp hành chính", required: true },
      {
        key: "parentId",
        label: "ID khu vực cha (nếu có)",
        type: "number",
        min: 1,
      },
      { key: "isActive", label: "Cho phép hoạt động", type: "checkbox" },
    ],
  },
  basins: {
    label: "Hệ thống sông",
    columns: [
      { key: "name", label: "Tên hệ thống" },
      { key: "code", label: "Mã" },
      { key: "description", label: "Mô tả" },
      { key: "isActive", label: "Trạng thái" },
    ],
    fields: [
      { key: "code", label: "Mã hệ thống", required: true, immutable: true },
      { key: "name", label: "Tên hệ thống sông", required: true },
      { key: "description", label: "Mô tả", type: "textarea" },
      { key: "isActive", label: "Cho phép hoạt động", type: "checkbox" },
    ],
  },
  stations: {
    label: "Trạm quan trắc",
    columns: [
      { key: "name", label: "Tên trạm" },
      { key: "code", label: "Mã" },
      { key: "type", label: "Loại" },
      { key: "basinId", label: "Hệ thống sông" },
      { key: "areaId", label: "Khu vực" },
      { key: "latitude", label: "Vĩ độ" },
      { key: "longitude", label: "Kinh độ" },
      { key: "riverBranchId", label: "ID nhánh sông" },
      { key: "updateSourceId", label: "ID nguồn cập nhật" },
    ],
    fields: [
      { key: "code", label: "Mã trạm", required: true, immutable: true },
      { key: "name", label: "Tên trạm", required: true },
      { key: "type", label: "Loại trạm", required: true },
      {
        key: "basinId",
        immutable: true,
        label: "Hệ thống sông",
        type: "number",
        required: true,
        min: 1,
      },
      {
        key: "areaId",
        label: "Khu vực",
        type: "number",
        required: true,
        min: 1,
      },
      {
        key: "latitude",
        label: "Vĩ độ",
        type: "number",
        min: -90,
        max: 90,
        step: "any",
      },
      {
        key: "longitude",
        label: "Kinh độ",
        type: "number",
        min: -180,
        max: 180,
        step: "any",
      },
    ],
  },
  branches: {
    label: "Nhánh sông",
    columns: [
      { key: "name", label: "Tên nhánh" },
      { key: "code", label: "Mã" },
      { key: "basinId", label: "ID hệ thống sông" },
    ],
    fields: [
      { key: "code", label: "Mã nhánh", required: true, immutable: true },
      { key: "name", label: "Tên nhánh", required: true },
      {
        key: "basinId",
        label: "Hệ thống sông",
        type: "number",
        required: true,
        min: 1,
        immutable: true,
      },
    ],
  },
  metrics: {
    label: "Thông số đo",
    columns: [
      { key: "name", label: "Tên thông số" },
      { key: "code", label: "Mã" },
      { key: "quantityType", label: "Loại đại lượng" },
    ],
    fields: [
      { key: "code", label: "Mã thông số", required: true, immutable: true },
      { key: "name", label: "Tên thông số", required: true },
      {
        key: "quantityType",
        label: "Loại đại lượng",
        required: true,
        immutable: true,
      },
    ],
  },
  sources: {
    label: "Nguồn dữ liệu",
    columns: [
      { key: "name", label: "Tên nguồn" },
      { key: "sourceType", label: "Loại nguồn" },
      { key: "status", label: "Trạng thái cấu hình" },
      { key: "timeBasis", label: "Cơ sở thời gian" },
      { key: "supportsUpdates", label: "Hỗ trợ cập nhật" },
    ],
    fields: [
      { key: "name", label: "Tên nguồn", required: true, immutable: true },
      {
        key: "sourceType",
        label: "Loại nguồn",
        required: true,
        immutable: true,
      },
      {
        key: "url",
        label: "URL tham chiếu (không chứa thông tin đăng nhập)",
        type: "url",
      },
      {
        key: "timeBasis",
        label: "Cơ sở thời gian",
        type: "select",
        options: [
          {
            value: "SOURCE_LOCAL_UNVERIFIED",
            label: "Giờ nguồn chưa xác minh",
          },
          { value: "VIETNAM_LOCAL", label: "Giờ Việt Nam" },
          { value: "UTC", label: "UTC" },
        ],
      },
      {
        key: "supportsUpdates",
        label: "Nguồn hỗ trợ cập nhật",
        type: "checkbox",
      },
      { key: "isActive", label: "Cho phép hoạt động", type: "checkbox" },
    ],
  },
};
