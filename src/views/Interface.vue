<template>
	<el-tabs type='card'>
		<el-tab-pane label="项目接口">
			<el-table :data="inner_interfaces" style="width: 100%">
			    <el-table-column label="接口名称" prop="name" />
			    <el-table-column label="请求方法" prop="method" />
				<el-table-column label="接口地址" prop="url" />
				<el-table-column label="创建时间" prop="create_time" sortable />
				<el-table-column label="更新时间" prop="update_time" sortable />
			    <el-table-column align="right" min-width="200">
			      <template #header>
					<el-button type='primary' :icon="Plus">新增</el-button>
			      </template>
			      <template #default="scope">
			        <el-button :icon="Edit" size="small"
			          >编辑</el-button
			        >
			        <el-button
			          size="small"
			          type="danger"
					  :icon="Delete"
			          >删除</el-button
			        >
			      </template>
			    </el-table-column>
			  </el-table>
		</el-tab-pane>
		<el-tab-pane label="外部接口">
			<el-table :data="out_interfaces">
			    <el-table-column label="接口名称" prop="name" />
			    <el-table-column label="请求方法" prop="method" />
				<el-table-column label="接口地址" prop="url" />
				<el-table-column label="创建时间" prop="create_time" sortable />
				<el-table-column label="更新时间" prop="update_time" sortable />
			    <el-table-column align="right" width="200">
			      <template #header>
					<el-button type='primary' :icon="Plus">新增</el-button>
			      </template>
			      <template #default="scope">
			        <el-button :icon="Edit" size="small"
			          >编辑</el-button
			        >
			        <el-button
			          size="small"
			          type="danger"
					  :icon="Delete"
			          >删除</el-button
			        >
			      </template>
			    </el-table-column>
			  </el-table>
		</el-tab-pane>
	</el-tabs>
	
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { Delete, Edit, Plus} from '@element-plus/icons-vue'

export default{
	setup() {
		return {
			Edit,
			Delete,
			Plus
		}
	},
	computed:{
		...mapState(['interfaces']),
		...mapGetters(['inner_interfaces', 'out_interfaces'])
	},
	methods:{
		...mapActions(['getAllInterfaces'])
	},
	created() {
		this.getAllInterfaces()
	}
}
</script>

<style>
	
</style>
