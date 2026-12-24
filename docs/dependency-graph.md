# Dependency graph

Which file uses which, drawn from the code by dependency-cruiser. An arrow means
"imports". Do not edit by hand: run `npm run graph` after changing imports.

The rules these connections must follow are in `.dependency-cruiser.cjs`.

```mermaid
flowchart LR

subgraph src["src"]
  subgraph src_client["client"]
    src_client_App_tsx["App.tsx"]
    src_client_api_ts["api.ts"]
    subgraph src_client_components["components"]
      src_client_components_AppHeader_tsx["AppHeader.tsx"]
      src_client_components_LogoMark_tsx["LogoMark.tsx"]
      src_client_components_CampaignOverview_tsx["CampaignOverview.tsx"]
      src_client_components_MapsPanel_tsx["MapsPanel.tsx"]
      src_client_components_AddMapButton_tsx["AddMapButton.tsx"]
      src_client_components_MapRow_tsx["MapRow.tsx"]
      src_client_components_MapThumbnail_tsx["MapThumbnail.tsx"]
      src_client_components_MapScreen_tsx["MapScreen.tsx"]
      src_client_components_MapTrail_tsx["MapTrail.tsx"]
      src_client_components_MapWorkspace_tsx["MapWorkspace.tsx"]
      src_client_components_AreaNameForm_tsx["AreaNameForm.tsx"]
      src_client_components_DraftLayer_tsx["DraftLayer.tsx"]
      src_client_components_DrawingCard_tsx["DrawingCard.tsx"]
      src_client_components_MapViewer_tsx["MapViewer.tsx"]
      src_client_components_AreaLayer_tsx["AreaLayer.tsx"]
      src_client_components_PlacePinCard_tsx["PlacePinCard.tsx"]
      src_client_components_SelectedAreaCard_tsx["SelectedAreaCard.tsx"]
      src_client_components_AreaLink_tsx["AreaLink.tsx"]
      src_client_components_MapPicker_tsx["MapPicker.tsx"]
      src_client_components_PinPicturePicker_tsx["PinPicturePicker.tsx"]
      src_client_components_StatusPanel_tsx["StatusPanel.tsx"]
    end
    src_client_navigation_ts["navigation.ts"]
    src_client_picked_file_ts["picked-file.ts"]
    src_client_outline_ts["outline.ts"]
    src_client_map_position_ts["map-position.ts"]
    src_client_pin_icon_ts["pin-icon.ts"]
    src_client_main_tsx["main.tsx"]
    subgraph src_client_styles["styles"]
      src_client_styles_global_css["global.css"]
    end
  end
  subgraph src_shared["shared"]
    src_shared_api_ts["api.ts"]
    src_shared_campaign_ts["campaign.ts"]
    src_shared_map_ts["map.ts"]
  end
  subgraph src_server["server"]
    src_server_app_ts["app.ts"]
    src_server_campaign_folder_ts["campaign-folder.ts"]
    src_server_map_folder_ts["map-folder.ts"]
    src_server_tile_maker_ts["tile-maker.ts"]
    src_server_pin_image_folder_ts["pin-image-folder.ts"]
    src_server_main_ts["main.ts"]
  end
end
src_client_App_tsx-->src_client_api_ts
src_client_App_tsx-->src_client_components_AppHeader_tsx
src_client_App_tsx-->src_client_components_CampaignOverview_tsx
src_client_App_tsx-->src_client_components_MapScreen_tsx
src_client_App_tsx-->src_client_components_StatusPanel_tsx
src_client_App_tsx-->src_client_navigation_ts
src_client_api_ts-->src_shared_api_ts
src_client_api_ts-->src_shared_map_ts
src_shared_api_ts-->src_shared_campaign_ts
src_shared_api_ts-->src_shared_map_ts
src_client_components_AppHeader_tsx-->src_client_components_LogoMark_tsx
src_client_components_CampaignOverview_tsx-->src_shared_campaign_ts
src_client_components_CampaignOverview_tsx-->src_client_components_MapsPanel_tsx
src_client_components_MapsPanel_tsx-->src_client_api_ts
src_client_components_MapsPanel_tsx-->src_client_components_AddMapButton_tsx
src_client_components_MapsPanel_tsx-->src_client_components_LogoMark_tsx
src_client_components_MapsPanel_tsx-->src_client_components_MapRow_tsx
src_client_components_AddMapButton_tsx-->src_shared_api_ts
src_client_components_AddMapButton_tsx-->src_client_api_ts
src_client_components_AddMapButton_tsx-->src_client_navigation_ts
src_client_components_AddMapButton_tsx-->src_client_picked_file_ts
src_client_picked_file_ts-->src_shared_api_ts
src_client_components_MapRow_tsx-->src_shared_api_ts
src_client_components_MapRow_tsx-->src_shared_map_ts
src_client_components_MapRow_tsx-->src_client_api_ts
src_client_components_MapRow_tsx-->src_client_navigation_ts
src_client_components_MapRow_tsx-->src_client_components_MapThumbnail_tsx
src_client_components_MapThumbnail_tsx-->src_shared_api_ts
src_client_components_MapThumbnail_tsx-->src_shared_map_ts
src_client_components_MapScreen_tsx-->src_client_api_ts
src_client_components_MapScreen_tsx-->src_client_navigation_ts
src_client_components_MapScreen_tsx-->src_client_components_MapTrail_tsx
src_client_components_MapScreen_tsx-->src_client_components_MapWorkspace_tsx
src_client_components_MapScreen_tsx-->src_client_components_StatusPanel_tsx
src_client_components_MapTrail_tsx-->src_shared_map_ts
src_client_components_MapTrail_tsx-->src_client_navigation_ts
src_client_components_MapWorkspace_tsx-->src_shared_map_ts
src_client_components_MapWorkspace_tsx-->src_client_api_ts
src_client_components_MapWorkspace_tsx-->src_client_outline_ts
src_client_components_MapWorkspace_tsx-->src_client_components_AreaNameForm_tsx
src_client_components_MapWorkspace_tsx-->src_client_components_DraftLayer_tsx
src_client_components_MapWorkspace_tsx-->src_client_components_DrawingCard_tsx
src_client_components_MapWorkspace_tsx-->src_client_components_MapViewer_tsx
src_client_components_MapWorkspace_tsx-->src_client_components_PlacePinCard_tsx
src_client_components_MapWorkspace_tsx-->src_client_components_SelectedAreaCard_tsx
src_client_outline_ts-->src_shared_map_ts
src_client_components_AreaNameForm_tsx-->src_shared_api_ts
src_client_components_AreaNameForm_tsx-->src_shared_map_ts
src_client_components_DraftLayer_tsx-->src_shared_map_ts
src_client_components_DraftLayer_tsx-->src_client_map_position_ts
src_client_components_DraftLayer_tsx-->src_client_pin_icon_ts
src_client_map_position_ts-->src_shared_map_ts
src_client_pin_icon_ts-->src_shared_api_ts
src_client_components_DrawingCard_tsx-->src_shared_map_ts
src_client_components_MapViewer_tsx-->src_shared_api_ts
src_client_components_MapViewer_tsx-->src_shared_map_ts
src_client_components_MapViewer_tsx-->src_client_map_position_ts
src_client_components_MapViewer_tsx-->src_client_components_AreaLayer_tsx
src_client_components_MapViewer_tsx-->src_client_components_DraftLayer_tsx
src_client_components_AreaLayer_tsx-->src_shared_map_ts
src_client_components_AreaLayer_tsx-->src_client_map_position_ts
src_client_components_AreaLayer_tsx-->src_client_outline_ts
src_client_components_AreaLayer_tsx-->src_client_pin_icon_ts
src_client_components_SelectedAreaCard_tsx-->src_shared_api_ts
src_client_components_SelectedAreaCard_tsx-->src_shared_map_ts
src_client_components_SelectedAreaCard_tsx-->src_client_components_AreaLink_tsx
src_client_components_SelectedAreaCard_tsx-->src_client_components_AreaNameForm_tsx
src_client_components_SelectedAreaCard_tsx-->src_client_components_MapPicker_tsx
src_client_components_SelectedAreaCard_tsx-->src_client_components_PinPicturePicker_tsx
src_client_components_AreaLink_tsx-->src_shared_map_ts
src_client_components_MapPicker_tsx-->src_shared_api_ts
src_client_components_MapPicker_tsx-->src_shared_map_ts
src_client_components_MapPicker_tsx-->src_client_components_MapThumbnail_tsx
src_client_components_PinPicturePicker_tsx-->src_shared_api_ts
src_client_components_PinPicturePicker_tsx-->src_client_api_ts
src_client_components_PinPicturePicker_tsx-->src_client_picked_file_ts
src_client_components_PinPicturePicker_tsx-->src_client_pin_icon_ts
src_client_main_tsx-->src_client_App_tsx
src_client_main_tsx-->src_client_styles_global_css
src_server_app_ts-->src_shared_api_ts
src_server_app_ts-->src_shared_map_ts
src_server_app_ts-->src_server_campaign_folder_ts
src_server_app_ts-->src_server_map_folder_ts
src_server_app_ts-->src_server_pin_image_folder_ts
src_server_campaign_folder_ts-->src_shared_campaign_ts
src_server_map_folder_ts-->src_shared_api_ts
src_server_map_folder_ts-->src_shared_map_ts
src_server_map_folder_ts-->src_server_tile_maker_ts
src_server_tile_maker_ts-->src_shared_map_ts
src_server_pin_image_folder_ts-->src_shared_map_ts
src_server_pin_image_folder_ts-->src_server_tile_maker_ts
src_server_main_ts-->src_server_app_ts
```
