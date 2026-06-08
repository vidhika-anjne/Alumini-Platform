import { memo } from 'react'
import { FixedSizeList as List } from 'react-window'
import AutoSizer from 'react-virtualized-auto-sizer'
import ConversationListItem from './ConversationListItem'

const ROW_HEIGHT = 76

const ConversationList = ({
  conversations,
  currentUserId,
  selectedId,
  onSelect,
  themed,
}) => {
  return (
    <div className="h-full">
      <AutoSizer>
        {({ height, width }) => (
          <List
            height={height}
            width={width}
            itemCount={conversations.length}
            itemSize={ROW_HEIGHT}
            itemData={{ conversations, currentUserId, selectedId, onSelect, themed }}
          >
            {({ index, style, data }) => {
              const convo = data.conversations[index]
              return (
                <div style={style} className="border-b border-slate-100/10 dark:border-slate-800/40">
                  <ConversationListItem
                    conversation={convo}
                    currentUserId={data.currentUserId}
                    isSelected={data.selectedId === convo.conversationId}
                    onSelect={data.onSelect}
                    themed={data.themed}
                  />
                </div>
              )
            }}
          </List>
        )}
      </AutoSizer>
    </div>
  )
}


export default memo(ConversationList)
