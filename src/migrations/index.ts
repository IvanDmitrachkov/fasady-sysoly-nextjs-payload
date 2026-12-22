import * as migration_20261219_062919_initial from './20261219_062919_initial';
import * as migration_20261219_083538_add_catalog from './20261219_083538_add_catalog';
import * as migration_20261219_085022_add_content_mcp from './20261219_085022_add_content_mcp';
import * as migration_20261219_113802_add_catalog_thumbnail from './20261219_113802_add_catalog_thumbnail';
import * as migration_20261219_114300_add_catalog_gallery from './20261219_114300_add_catalog_gallery';
import * as migration_20261219_121948_add_price_list from './20261219_121948_add_price_list';
import * as migration_20261219_125301_link_prices_to_catalog from './20261219_125301_link_prices_to_catalog';
import * as migration_20261219_130123_reorganize_site_content from './20261219_130123_reorganize_site_content';
import * as migration_20261219_132010_add_order_page from './20261219_132010_add_order_page';
import * as migration_20261219_132942_add_mcp_content_read_permissions from './20261219_132942_add_mcp_content_read_permissions';
import * as migration_20261219_133255_add_mcp_price_draft_permission from './20261219_133255_add_mcp_price_draft_permission';
import * as migration_20261219_164807_add_mcp_media_upload_permission from './20261219_164807_add_mcp_media_upload_permission';
import * as migration_20261219_165219_add_mcp_media_search_permission from './20261219_165219_add_mcp_media_search_permission';
import * as migration_20261220_110000_use_gallery_for_product_cover from './20261220_110000_use_gallery_for_product_cover';
import * as migration_20261222_070205_add_additional_contacts from './20261222_070205_add_additional_contacts';

export const migrations = [
  {
    up: migration_20261219_062919_initial.up,
    down: migration_20261219_062919_initial.down,
    name: '20261219_062919_initial',
  },
  {
    up: migration_20261219_083538_add_catalog.up,
    down: migration_20261219_083538_add_catalog.down,
    name: '20261219_083538_add_catalog',
  },
  {
    up: migration_20261219_085022_add_content_mcp.up,
    down: migration_20261219_085022_add_content_mcp.down,
    name: '20261219_085022_add_content_mcp',
  },
  {
    up: migration_20261219_113802_add_catalog_thumbnail.up,
    down: migration_20261219_113802_add_catalog_thumbnail.down,
    name: '20261219_113802_add_catalog_thumbnail',
  },
  {
    up: migration_20261219_114300_add_catalog_gallery.up,
    down: migration_20261219_114300_add_catalog_gallery.down,
    name: '20261219_114300_add_catalog_gallery',
  },
  {
    up: migration_20261219_121948_add_price_list.up,
    down: migration_20261219_121948_add_price_list.down,
    name: '20261219_121948_add_price_list',
  },
  {
    up: migration_20261219_125301_link_prices_to_catalog.up,
    down: migration_20261219_125301_link_prices_to_catalog.down,
    name: '20261219_125301_link_prices_to_catalog',
  },
  {
    up: migration_20261219_130123_reorganize_site_content.up,
    down: migration_20261219_130123_reorganize_site_content.down,
    name: '20261219_130123_reorganize_site_content',
  },
  {
    up: migration_20261219_132010_add_order_page.up,
    down: migration_20261219_132010_add_order_page.down,
    name: '20261219_132010_add_order_page',
  },
  {
    up: migration_20261219_132942_add_mcp_content_read_permissions.up,
    down: migration_20261219_132942_add_mcp_content_read_permissions.down,
    name: '20261219_132942_add_mcp_content_read_permissions',
  },
  {
    up: migration_20261219_133255_add_mcp_price_draft_permission.up,
    down: migration_20261219_133255_add_mcp_price_draft_permission.down,
    name: '20261219_133255_add_mcp_price_draft_permission',
  },
  {
    up: migration_20261219_164807_add_mcp_media_upload_permission.up,
    down: migration_20261219_164807_add_mcp_media_upload_permission.down,
    name: '20261219_164807_add_mcp_media_upload_permission',
  },
  {
    up: migration_20261219_165219_add_mcp_media_search_permission.up,
    down: migration_20261219_165219_add_mcp_media_search_permission.down,
    name: '20261219_165219_add_mcp_media_search_permission',
  },
  {
    up: migration_20261220_110000_use_gallery_for_product_cover.up,
    down: migration_20261220_110000_use_gallery_for_product_cover.down,
    name: '20261220_110000_use_gallery_for_product_cover',
  },
  {
    up: migration_20261222_070205_add_additional_contacts.up,
    down: migration_20261222_070205_add_additional_contacts.down,
    name: '20261222_070205_add_additional_contacts'
  },
];
