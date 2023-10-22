<template>
	<div class='projectIndex'>
		<div class='data base_info'>
			<el-descriptions
			    class="margin-top"
			    title="基本信息"
			    :column="5"
			    :size="size"
			    border
			  >
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          项目名称
			        </div>
			      </template>
			      {{ projectInfo.name }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          项目负责人
			        </div>
			      </template>
			      {{ projectInfo.leader }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          项目描述
			        </div>
			      </template>
			      {{ projectInfo.desc }}
			    </el-descriptions-item>
			    <el-descriptions-item>
			      <template #label>
			        <div class="cell-item">
			          创建时间
			        </div>
			      </template>
			      {{ projectInfo.create_time }}
			    </el-descriptions-item>
				<el-descriptions-item>
				  <template #label>
				    <div class="cell-item">
				      更新时间
				    </div>
				  </template>
				  {{ projectInfo.update_time }}
				</el-descriptions-item>
			  </el-descriptions>
		</div>
		<div class='data interface_info'>
			<el-descriptions
			    class="margin-top"
			    title="数据看板"
			    :column="4"
			    :size="size"
			    border
			  >
				<div  v-for="item in projectInfo.info">
					<el-descriptions-item>
					    <template #label>
					      <div class="cell-item">
					        {{ item.name }}
					      </div>
					    </template>
					    {{ item.value }}
					  </el-descriptions-item>
				</div>
			</el-descriptions>
		</div>
		<div class='data bug_info'>
			<el-descriptions
			    class="margin-top"
			    title="Bug状态"
			    :column="4"
			    :size="size"
			    border
			  >
				<div  v-for="item in projectInfo.bugs">
					<el-descriptions-item>
					    <template #label>
					      <div class="cell-item">
					        {{ item.name }}
					      </div>
					    </template>
					    {{ item.value }}
					  </el-descriptions-item>
				</div>
			</el-descriptions>
			    
		</div>
	</div>
</template>

<script>
import {mapState} from 'vuex'
export default {
	data() {
		return {
		}
	},
	computed: {
		...mapState(['projectInfo'])
		
	},
	created() {
		
	}
}
</script>

<style scoped>
	.projectIndex{
		margin: 10px;
		background-color: ghostwhite;
	}
	.data {
		padding: 10px;
		background-color: white;
		margin-bottom: 10px;
	}
	

		
</style>
