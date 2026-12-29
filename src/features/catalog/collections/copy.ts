/** User-facing strings for the collection list and editor. */
export const collectionCopy = {
 search: "Search title or handle…",
 emptyTitle: "No collections",
 emptyDescription: "Collections you add will appear here.",
 noResultsTitle: "No collections match",
 noResultsDescription: "Try a different search or clear the filters.",
 columns: ["Collection", "Handle", "Status", "Products", ""],
 create: "Create",
 add: "New collection",
 edit: "Edit collection",
 back: "Back to collections",
 cancel: "Cancel",
 save: "Save",
 saved: "Collection saved",
 delete: "Delete",
 deleted: "Collection deleted",
 deleteTitle: "Delete collection",
 deleteDescription: (title: string) =>
 `${title} will be removed. Products stay in the catalog, they only lose this collection.`,
 deletedCount: (count: number) => (count === 1 ? "1 collection deleted" : `${count} collections deleted`),
 bulkDeleteTitle: "Delete collections",
 bulkDeleteDescription: (count: number) =>
 count === 1
 ? "The selected collection will be removed. Its products stay in the catalog."
 : `${count} collections will be removed. Their products stay in the catalog.`,
 rowActions: "Collection actions",
 viewInStore: "View in store",
 select: "Select",
 cancelSelect: "Cancel selection",
 selectAll: "Select all",
 deselectAll: "Deselect all",
 selectRow: "Select collection",
 deselectRow: "Remove from selection",
 selected: (count: number) => (count === 1 ? "1 selected" : `${count} selected`),
 filter: "Filter",
 filterLabel: "Filter collections",
 filterStatus: "Status",
 statusAll: "All",
 statusActive: "Active",
 statusPassive: "Hidden",
 apply: "Apply",
 activateSelected: "Activate",
 deactivateSelected: "Deactivate",
 deleteSelected: "Delete",
 activatedToast: (title: string) => `${title} is now active`,
 deactivatedToast: (title: string) => `${title} is now hidden`,
 bulkApplied: (count: number, active: boolean) =>
 count === 1
 ? active
 ? "1 collection activated"
 : "1 collection hidden"
 : active
 ? `${count} collections activated`
 : `${count} collections hidden`,
 updateFailed: "Could not update the collection",
 statusLabel: "Status",
 storeVisible: "Active",
 storeHidden: "Hidden",
 statusTitleOn: "Shown on the storefront",
 statusTitleOff: "Hidden from the storefront",
 formTitle: "Collection",
 title: "Title",
 handle: "Handle",
 handleHint: "Used in the storefront URL. Leave empty to generate it from the title.",
 productsTitle: "Products",
 productsEmpty: "No products in this collection yet.",
 productsAdd: "Add product",
 productsSearch: "Search by title or SKU",
 productsNoResults: "No products match",
 productsPrompt: "Search to add a product",
 productsRemove: "Remove from collection",
 productsAdded: "Added",
} as const
